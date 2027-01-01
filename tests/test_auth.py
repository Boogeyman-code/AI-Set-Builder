import sys
import os

# Ensure backend package is importable during tests
ROOT = os.path.dirname(os.path.dirname(__file__))
sys.path.insert(0, os.path.join(ROOT, "backend"))

from fastapi.testclient import TestClient
from app.main import app
from app.database.db import Base, get_db
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import pytest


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


def test_register_and_login(client):
    # Register
    resp = client.post(
        "/auth/register",
        json={"name": "Test User", "email": "tests@example.com", "password": "test pass 123"}
    )
    assert resp.status_code == 200
    assert resp.json()["email"] == "tests@example.com"

    from app.services.accounts import profile
    from app.models.user import User
    with TestingSessionLocal() as db:
        user = db.query(User).filter_by(email="tests@example.com").one()
        profile(db, user.id).verified = True
        db.commit()

    # Login
    resp2 = client.post(
        "/auth/login",
        json={"email": "tests@example.com", "password": "test pass 123"}
    )
    assert resp2.status_code == 200
    assert "access_token" in resp2.json()
