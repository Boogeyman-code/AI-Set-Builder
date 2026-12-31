import json
import os
import secrets
import tempfile

directory = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = "sqlite:///" + directory.name + "/app.db"
os.environ["JWT_SECRET"] = secrets.token_urlsafe(48)

os.environ["PRIVATE_DIR"] = directory.name
os.environ["SMTP_HOST"] = ""
os.environ["WEB_ORIGIN"] = "http://localhost:5173"
from email import policy
from email.parser import BytesParser
from pathlib import Path
from fastapi.testclient import TestClient
from app.main import app
from app.database.db import Base, engine
from app.ai_engine import set_generator
import httpx

Base.metadata.create_all(engine)
client = TestClient(app)


def token_for(email, purpose):
    for file in Path(directory.name).glob("*.eml"):
        msg = BytesParser(policy=policy.default).parsebytes(file.read_bytes())
        if str(msg["To"]) == email and "#" + purpose + "/" in msg.get_content():
            file.unlink()
            return msg.get_content().split("#" + purpose + "/")[1].split()[0]
    raise AssertionError("Missing email")


def login(name):
    data = dict(email=name + "@example.com", password="long demo password")
    assert (
        client.post("/auth/register", json=dict(name=name, **data)).status_code == 200
    )
    response = client.post(
        "/auth/confirm",
        json=dict(purpose="verify", token=token_for(data["email"], "verify")),
    )
    assert response.status_code == 200, response.text
    token = client.post("/auth/login", json=data).json()["access_token"]
    return {"Authorization": "Bearer " + token}


def test_account():
    headers = login("rita")
    assert client.get("/users/me", headers=headers).json()["name"] == "rita"
    assert (
        client.put(
            "/users/password",
            headers=headers,
            json=dict(
                current="long demo password", replacement="another demo password"
            ),
        ).status_code
        == 204
    )
    assert client.get("/users/me", headers=headers).status_code == 401


def test_plans():
    assert [p["price"] for p in client.get("/payments/plans").json()] == [
        0,
        1199,
        2399,
        3499,
        5499,
    ]


def test_set_flow(monkeypatch):
    headers = login("dj")
    body = dict(
        event_type="Wedding", genre="EDM", duration="1 Hour", crowd_type="Family"
    )
    path = "/sets/generate-and-save"

    def unavailable(*args, **kwargs):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr(set_generator.httpx, "post", unavailable)
    assert client.post(path, headers=headers, json=body).status_code == 503
    assert client.get("/dashboard/", headers=headers).json()["usage"]["remaining"] == 1
    monkeypatch.setattr(
        set_generator.httpx,
        "post",
        lambda url, **kw: httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json=dict(
                done=True,
                response=json.dumps(
                    {"tracks": [{"artist": "demo", "title": str(i)} for i in range(30)]}
                ),
            ),
        ),
    )
    result = client.post(path, headers=headers, json=body)
    assert result.status_code == 200, result.text
    assert client.get("/dashboard/", headers=headers).json()["usage"]["remaining"] == 0
    assert len(client.get("/sets/", headers=headers).json()) == 1
    detail = "/sets/" + str(result.json()["set_id"])
    assert (
        len(
            json.loads(client.get(detail, headers=headers).json()["generated_set"])[
                "tracks"
            ]
        )
        == 25
    )
    assert client.delete(detail, headers=headers).status_code == 204
    assert client.get("/dashboard/", headers=headers).json()["total_sets"] == 0
    assert client.post("/users/logout", headers=headers).status_code == 204


def test_counts():
    from app.schemas.set_schema import GenerateAndSaveRequest

    for duration, count in [
        ("30 Minutes", 13),
        ("1 Hour", 25),
        ("2 Hours", 50),
        ("3 Hours", 75),
        ("4 Hours", 100),
        ("5 Hours", 125),
        ("6 Hours", 150),
    ]:
        data = GenerateAndSaveRequest(
            duration=duration, event_type="Festival", genre="EDM", crowd_type="Mixed"
        )
        assert data.count == count
        assert data.total == count + (count + 4) // 5


def test_catalogue():
    headers = login("catalogue")
    from app.database.db import SessionLocal
    from app.services.subscription_service import grant

    with SessionLocal() as db:
        grant(
            db, client.get("/users/me", headers=headers).json()["id"], "Starter", "test"
        )
        db.commit()
    csv = "title,artist,bpm,key\n" + "".join(
        f'"Title, {i}",DJ,123,8A\n' for i in range(36)
    )
    tracks = client.post("/sets/import/csv", headers=headers, json={"csv": csv}).json()
    data = dict(
        event_type="Festival",
        genre="EDM",
        duration="1 Hour",
        style="Club",
        crowd_type="Mixed",
        source="catalogue",
        tracks=tracks,
    )
    path = "/sets/generate-and-save"
    assert (
        client.post(
            path, headers=headers, json={**data, "tracks": tracks[:35]}
        ).status_code
        == 422
    )
    sid = client.post(path, headers=headers, json=data).json()["set_id"]
    route = f"/sets/{sid}"
    plan = json.loads(client.get(route, headers=headers).json()["generated_set"])
    assert plan["count"] == 30 and len(plan["tracks"]) == 36
    change = dict(version=1, tracks=tracks[::-1])
    assert client.put(route, headers=headers, json=change).json()["version"] == 2
    assert client.put(route, headers=headers, json=change).status_code == 409
    assert client.get("/dashboard/", headers=headers).json()["usage"]["remaining"] == 10


def test_batched(monkeypatch):
    from app.schemas.set_schema import GenerateAndSaveRequest
    from itertools import count

    seq = count()

    def batch(*args):
        return [dict(title=str(next(seq)), artist="DJ") for _ in range(25)]

    monkeypatch.setattr(set_generator, "batch", batch)
    data = GenerateAndSaveRequest(
        duration="6 Hours",
        style="Custom",
        rate=60,
        event_type="Festival",
        genre="EDM",
        crowd_type="Mixed",
    )
    assert len(set_generator.generate_dj_set(data)) == 432
    data.reserves = False
    assert len(set_generator.generate_dj_set(data)) == 360


def test_provider_shapes(monkeypatch):
    encoded = json.dumps({"tracks": [{"title": "Example", "artist": "Artist"}]})
    for source, body in [
        ("gemini", {"candidates": [{"content": {"parts": [{"text": encoded}]}}]}),
        ("openai", {"choices": [{"message": {"content": encoded}}]}),
        ("claude", {"content": [{"text": encoded}]}),
        ("ollama", {"done": True, "response": encoded}),
    ]:

        def reply(url, **kwargs):
            return httpx.Response(200, request=httpx.Request("POST", url), json=body)

        monkeypatch.setattr(set_generator.httpx, "post", reply)
        assert set_generator.batch(source, "test", 1)[0]["artist"] == "Artist"


def make_admin(name):
    from app.database.db import SessionLocal
    from app.models.studio import Member

    headers = login(name)
    uid = client.get("/users/me", headers=headers).json()["id"]
    with SessionLocal() as db:
        db.get(Member, uid).admin = True
        db.commit()
    return headers


def test_reset_invite_and_feedback():
    admin = make_admin("organizer")
    dj = login("guest")
    email = "guest@example.com"
    assert (
        client.post(
            "/admin/invite", headers=admin, json=dict(email=email, tier="Elite", days=5)
        ).status_code
        == 200
    )
    invite = token_for(email, "invite")
    assert (
        client.post(
            "/auth/confirm", json=dict(purpose="invite", token=invite)
        ).status_code
        == 200
    )
    usage = client.get("/dashboard/", headers=dj).json()["usage"]
    assert usage["limit"] == 50 and usage["credits"] == 40 and usage["beta"]
    assert (
        client.post(
            "/feedback",
            headers=dj,
            json=dict(kind="Suggestion", rating=4, message="More genres please"),
        ).status_code
        == 200
    )
    fid = client.get("/admin", headers=admin).json()["feedback"][0]["id"]
    assert client.put(
        "/admin/feedback/" + str(fid), headers=admin, params={"state": "Resolved"}
    ).is_success
    assert client.get("/feedback", headers=dj).json()[0]["status"] == "Resolved"
    client.post("/auth/request", json=dict(email=email, purpose="reset"))
    token = token_for(email, "reset")
    assert client.post(
        "/auth/confirm",
        json=dict(purpose="reset", token=token, password="new demo password"),
    ).is_success
    assert client.get("/users/me", headers=dj).status_code == 401
    assert client.post(
        "/auth/login", json=dict(email=email, password="new demo password")
    ).is_success


def upload_track(headers, title, price):
    import wave, io

    buf = io.BytesIO()
    with wave.open(buf, "wb") as f:
        f.setparams((1, 2, 16000, 0, "NONE", "not compressed"))
        f.writeframes(bytes(32000))
    data = dict(
        title=title,
        price=price,
        bpm=123,
        key="8A",
        artist="DJ",
        energy=80,
        genre="House",
        rights="Test audio created locally",
        beta_allowed=True,
    )
    result = client.post(
        "/pool/upload",
        headers=headers,
        data={"metadata": json.dumps(data)},
        files={
            "audio": ("demo.wav", buf.getvalue()),
            "proof": ("rights.pdf", b"%PDF-1.4\n%%EOF"),
        },
    )
    assert result.is_success, result.text
    return result.json()["id"]


def test_release_lifecycle():
    import zipfile, io

    admin = make_admin("manager")
    producer = login("artist")
    dj = login("listener")
    uid = client.get("/users/me", headers=dj).json()["id"]
    path = "/admin/member/" + str(uid)
    assert client.post("/pool/producer", headers=producer).is_success
    ids = [upload_track(producer, "First", 149), upload_track(producer, "Second", 99)]
    assert not any(
        x["id"] in ids for x in client.get("/pool/", headers=dj).json()["releases"]
    )
    for rid in ids:
        assert client.get("/admin/proof/" + str(rid), headers=admin).content.startswith(
            b"%PDF"
        )
        assert client.put(
            "/admin/review/" + str(rid),
            headers=admin,
            json=dict(status="Approved", note="Test approved"),
        ).is_success
        assert (
            client.get("/pool/preview/" + str(rid), headers=dj).headers["content-type"]
            == "audio/mpeg"
        )
    assert client.post("/pool/star/" + str(ids[0]), headers=dj).is_success
    for action in ["Beta", "Annual"]:
        assert client.put(
            path, headers=admin, json=dict(action=action, tier="Pro")
        ).is_success
        usage = client.get("/pool/", headers=dj).json()["usage"]
        order = dict(ids=ids, expected=5, period=usage["period"])
        result = client.post("/pool/download", headers=dj, json=order)
        assert result.is_success, result.text[:80]
        assert len(zipfile.ZipFile(io.BytesIO(result.content)).namelist()) == 2
        single = client.post(
            "/pool/download",
            headers=dj,
            json=dict(ids=ids[:1], expected=0, period=usage["period"]),
        )
        assert single.content.startswith(b"RIFF")
        assert client.get("/pool/", headers=dj).json()["usage"]["credits"] == 20
        assert client.put(path, headers=admin, json=dict(action="Revoke")).is_success
    ledger = client.get("/pool/studio", headers=producer).json()["ledger"]
    assert len(ledger) == 4 and sum(a["paise"] for a in ledger) == 19840
    assert client.post("/pool/withdraw/" + str(ids[0]), headers=producer).is_success
    assert all(
        r["id"] != ids[0] for r in client.get("/pool/", headers=dj).json()["releases"]
    )


def test_annual_rollover(monkeypatch):
    from app.services import subscription_service as service
    from app.database.db import SessionLocal
    from datetime import datetime

    dj = login("annual")
    uid = client.get("/users/me", headers=dj).json()["id"]
    with SessionLocal() as db:
        monkeypatch.setattr(service, "now", lambda: datetime(2030, 1, 31))
        service.grant(db, uid, "Pro", "operator", beta=False, months=12)
        first, usage = service.entitlement(db, uid)
        assert usage["credits"] == 25
        first.spent = 10
        db.commit()
        monkeypatch.setattr(service, "now", lambda: datetime(2030, 2, 28))
        second, usage = service.entitlement(db, uid)
        assert usage["credits"] == 40 and usage["remaining"] == 25
        second.spent = 5
        db.commit()
        monkeypatch.setattr(service, "now", lambda: datetime(2030, 3, 31))
        assert service.entitlement(db, uid)[1]["credits"] == 50
        monkeypatch.setattr(service, "now", lambda: datetime(2031, 1, 31))
        assert service.entitlement(db, uid)[1]["plan"] == "Free"


def test_cancel_invitation():
    admin = make_admin("host")
    data = dict(email="future@example.com", tier="Pro", days=7)
    assert client.post("/admin/invite", headers=admin, json=data).is_success
    token = token_for(data["email"], "invite")
    assert client.post("/admin/invite/cancel", headers=admin, json=data).is_success
    assert (
        client.post(
            "/auth/confirm", json=dict(purpose="invite", token=token)
        ).status_code
        == 400
    )


def test_workspace_export_close():
    h = login("prefs")
    data = dict(
        genre="EDM",
        energy=80,
        event_type="Festival",
        crowd_type="Family",
        duration="1 Hour",
        rate=35,
        style="Festival",
        mood="Bright",
    )
    assert client.put("/users/preferences", headers=h, json=data).is_success
    assert client.get("/dashboard/", headers=h).json()["preferences"] == data
    result = client.get("/users/export", headers=h).json()
    assert result["preferences"] == data and "password" not in result
    assert (
        client.post(
            "/users/close",
            headers=h,
            json=dict(password="long demo password", confirm="DELETE"),
        ).status_code
        == 204
    )
    assert client.get("/users/me", headers=h).status_code == 401


def test_alternative_and_history(monkeypatch):
    from app.routers import sets
    from app.database.db import SessionLocal
    from app.services.subscription_service import grant

    h = login("alternatives")
    uid = client.get("/users/me", headers=h).json()["id"]
    with SessionLocal() as db:
        grant(db, uid, "Starter", "test")
        db.commit()
    suggestions = [dict(title=str(i), artist="Test") for i in range(25)]
    monkeypatch.setattr(set_generator, "batch", lambda *args: suggestions)
    body = dict(
        genre="EDM",
        event_type="Festival",
        crowd_type="Family",
        duration="1 Hour",
        reserves=False,
    )

    def generate():
        return client.post("/sets/generate-and-save", headers=h, json=body).json()[
            "set_id"
        ]

    first = generate()
    url = f"/sets/{generate()}"
    report = client.get(url + "/check", headers=h).json()
    assert all(t["previous"] == first and not t["matches"] for t in report["rows"])

    def replace():
        return client.post(url + "/replace", headers=h, json=dict(version=1, index=1))

    monkeypatch.setattr(sets, "batch", lambda *args: suggestions)
    assert replace().status_code == 503
    monkeypatch.setattr(sets, "batch", lambda *args: [dict(title="New", artist="Test")])
    result = replace().json()
    assert result["version"] == 2 and result["tracks"][1]["title"] == "New"
    assert replace().status_code == 409
    assert client.get("/dashboard/", headers=h).json()["usage"]["remaining"] == 7


def test_code_and_replies():
    import re
    data = dict(email="beta@example.com", password="long demo password")
    assert client.post("/auth/register", json=dict(name="Beta", **data)).is_success
    for file in Path(directory.name).glob("*.eml"):
        msg = BytesParser(policy=policy.default).parsebytes(file.read_bytes())
        if str(msg["To"]) == data["email"]:
            break
    code = re.search(r"Verification code ([0-9]{8})", msg.get_content())[1]
    payload = dict(email=data["email"], code=code)
    assert client.post("/auth/verify-code", json=payload).is_success
    assert client.post("/auth/verify-code", json=payload).status_code == 400
    token = client.post("/auth/login", json=data).json()["access_token"]
    dj = {"Authorization": "Bearer " + token}
    admin = make_admin("helper")
    ticket = dict(kind="Account", message="Need some help", rating=4)
    assert client.post("/feedback", headers=dj, json=ticket).is_success
    fid = client.get("/feedback", headers=dj).json()[0]["id"]
    url = f"/feedback/{fid}/reply"
    assert client.post(url, headers=admin, json=dict(message="Hello")).is_success
    assert client.post(url, headers=dj, json=dict(message="Thank you")).is_success
    reports = client.get("/feedback", headers=dj).json()
    assert [r["staff"] for r in reports[0]["replies"]] == [True, False]
    assert len(client.get("/users/export", headers=dj).json()["replies"]) == 2
    close = dict(password=data["password"], confirm="DELETE")
    assert client.post("/users/close", headers=dj, json=close).status_code == 204
