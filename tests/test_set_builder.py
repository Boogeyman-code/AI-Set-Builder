import sys
import os
from uuid import uuid4
from unittest.mock import patch

# Ensure backend package is importable during tests
ROOT = os.path.dirname(os.path.dirname(__file__))
sys.path.insert(0, os.path.join(ROOT, "backend"))

from fastapi.testclient import TestClient
from app.main import app
from app.database.db import Base, get_db
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import pytest

from app.auth.jwt_handler import create_access_token
from app.models.user import User
from app.schemas.set_schema import Track


# Use a file-based SQLite DB for tests to avoid in-memory cross-connection issues
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_db.sqlite3"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="module")
def db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def client(db):

    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as c:
        yield c


def test_generate_and_save_with_auth(client, db):
    unique_email = f"gen_{uuid4().hex}@test.com"

    user = User(name="Gen Test", email=unique_email, password="pwd")
    db.add(user)
    db.commit()
    db.refresh(user)

    from app.services.accounts import profile
    profile(db, user.id).verified = True
    db.commit()
    token = create_access_token(db, user)

    payload = {
        "event_type": "Wedding",
        "genre": "EDM",
        "duration": "1 Hour",
        "crowd_type": "Festival Crowd"
    }

    suggestions = [
        Track(title=f"Track {i}", artist="Test Artist", bpm=120 + i % 20, key="8A", energy=60)
        for i in range(25)
    ]
    with patch("app.routers.sets.generate_dj_set", return_value=suggestions):
        resp = client.post(
            "/sets/generate-and-save",
            headers={"Authorization": f"Bearer {token}"},
            json=payload
        )

    assert resp.status_code == 200
    data = resp.json()
    assert data.get("set_id") is not None
    assert data.get("subscription")["used"] >= 1
