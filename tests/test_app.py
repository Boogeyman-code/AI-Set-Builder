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
            json=dict(done=True, response="Preview"),
        ),
    )
    result = client.post(path, headers=headers, json=body)
    assert result.status_code == 200, result.text
    assert client.get("/dashboard/", headers=headers).json()["usage"]["remaining"] == 0
    assert len(client.get("/sets/", headers=headers).json()) == 1
    detail = "/sets/" + str(result.json()["set_id"])
    assert client.get(detail, headers=headers).json()["generated_set"] == "Preview"
    assert client.delete(detail, headers=headers).status_code == 204
    assert client.get("/dashboard/", headers=headers).json()["total_sets"] == 0
    assert client.post("/users/logout", headers=headers).status_code == 204
