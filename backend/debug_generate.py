import os
import sys
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.getcwd(), 'backend'))

from fastapi.testclient import TestClient
from app.main import app
from app.database.db import Base, get_db
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.auth.jwt_handler import create_access_token
from app.models.user import User

SQLALCHEMY_DATABASE_URL = 'sqlite:///./test_db.sqlite3'
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={'check_same_thread': False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)
db = TestingSessionLocal()


def override_get_db():
    try:
        yield db
    finally:
        pass


app.dependency_overrides[get_db] = override_get_db

with TestClient(app) as c:
    user = User(name='Gen Test', email='gen_debug@test.com', password='pwd')
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({'sub': user.email})
    payload = {'event_type': 'Wedding', 'genre': 'EDM', 'duration': '1 Hour', 'crowd_type': 'Festival Crowd'}

    with patch('app.routers.sets.generate_ai_set', return_value='fake ai response'):
        r = c.post('/sets/generate-and-save', headers={'Authorization': f'Bearer {token}'}, json=payload)

    print('status', r.status_code)
    print('text', r.text)
    try:
        print('json', r.json())
    except Exception as exc:
        print('json_error', exc)
