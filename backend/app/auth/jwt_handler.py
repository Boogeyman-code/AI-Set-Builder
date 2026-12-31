from app.services.accounts import profile
import secrets
import time
import jwt
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.user import LoginSession, User
from app.core.config import SECRET


def create_access_token(db, user):
    now = int(time.time())
    key = secrets.token_urlsafe(32)
    expires = now + 3600
    db.query(LoginSession).filter(LoginSession.expires <= now).delete()
    db.add(LoginSession(id=key, user_id=user.id, expires=expires))
    db.commit()
    return jwt.encode(
        dict(sub=str(user.id), iat=now, exp=expires, jti=key), SECRET, algorithm="HS256"
    )


def current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer()),
    db: Session = Depends(get_db),
):
    denied = HTTPException(401, "Sign in again")
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET,
            algorithms=["HS256"],
            options={"require": ["exp", "sub", "jti"]},
        )
    except jwt.InvalidTokenError:
        raise denied from None
    session = db.get(LoginSession, payload["jti"])
    if not session or str(session.user_id) != payload["sub"]:
        raise denied
    user = db.get(User, session.user_id)
    if not user:
        raise denied
    m = profile(db, user.id)
    if m.blocked or not m.verified:
        raise denied
    request.state.login = session
    return user


def admin(user=Depends(current_user), db: Session = Depends(get_db)):
    if not profile(db, user.id).admin:
        raise HTTPException(403, "Administrator access required")
    return user


def producer(user=Depends(current_user), db: Session = Depends(get_db)):
    if not profile(db, user.id).producer:
        raise HTTPException(403, "Activate your producer profile first")
    return user
