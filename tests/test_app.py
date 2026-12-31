import json
import os
import secrets
import tempfile

directory = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = "sqlite:///" + directory.name + "/app.db"
os.environ["JWT_SECRET"] = secrets.token_urlsafe(48)

from fastapi.testclient import TestClient
from app.main import app
from app.database.db import Base, engine
from app.ai_engine import set_generator
import httpx

Base.metadata.create_all(engine)
client = TestClient(app)


def login(name):
    data = dict(email=name + "@example.com", password="long demo password")
    assert (
        client.post("/auth/register", json=dict(name=name, **data)).status_code == 200
    )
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
    assert [p["price"] for p in client.get("/payments/plans").json()] == [0, 549, 4999]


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
        == 30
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
    assert client.get("/dashboard/", headers=headers).json()["usage"]["remaining"] == 1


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
