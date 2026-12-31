from app.services.accounts import issue, profile, consume
from app.models.studio import now
from app.models.user import User, LoginSession
from app.services.subscription_service import grant
from app.auth.password_handler import hash_password
from pydantic import BaseModel, EmailStr, Field
from typing import Literal
from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.database.db import get_db

from app.schemas.user_schema import UserCreate, UserResponse, UserLogin, Token

from app.services.auth_service import create_user, authenticate_user

from app.auth.jwt_handler import create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):

    created_user = create_user(db, user)

    if not created_user:
        raise HTTPException(status_code=400, detail="Email already exists")

    profile(db, created_user.id)
    issue(db, created_user.email, "verify")
    return created_user


@router.post("/login", response_model=Token)
def login(user: UserLogin, db: Session = Depends(get_db)):

    authenticated_user = authenticate_user(db, user.email, user.password)

    if not authenticated_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    m = profile(db, authenticated_user.id)
    if m.blocked:
        raise HTTPException(403, "Account suspended. Contact support.")
    if not m.verified:
        raise HTTPException(
            403, "Verify your email before signing in. Use Resend if needed."
        )
    m.last_login = now()
    access_token = create_access_token(db, authenticated_user)

    return {"access_token": access_token, "token_type": "bearer"}


class MailRequest(BaseModel):
    email: EmailStr
    purpose: Literal["reset", "verify"]


class Confirm(BaseModel):
    token: str = Field(min_length=32, max_length=100)
    purpose: Literal["reset", "verify", "invite"]
    password: str = Field(default="", max_length=72)


@router.post("/request")
def request_mail(data: MailRequest, db: Session = Depends(get_db)):
    u = db.query(User).filter_by(email=data.email).first()
    if u and (data.purpose == "reset" or not profile(db, u.id).verified):
        issue(db, u.email, data.purpose)
    return {"message": "If eligible, you will receive a link. Check your inbox."}


@router.post("/confirm")
def confirm(data: Confirm, db: Session = Depends(get_db)):
    user, record = consume(db, data.purpose, data.token)
    m = profile(db, user.id)
    if m.blocked:
        raise HTTPException(403, "Contact support.")
    m.verified = True
    if data.purpose == "reset":
        if len(data.password) < 12 or len(data.password.encode()) > 72:
            raise HTTPException(422, "Use 12 characters or more, up to 72 bytes.")
        user.password = hash_password(data.password)
        db.query(LoginSession).filter_by(user_id=user.id).delete()
    if data.purpose == "invite":
        grant(db, user.id, record.tier, "invitation", days=record.days)
    db.commit()
    return {"message": "Account updated. Sign in to continue."}


class Verification(BaseModel):
    email: EmailStr
    code: str = Field(pattern=r"^[0-9]{8}$")


@router.post("/verify-code")
def verify_code(data: Verification, db: Session = Depends(get_db)):
    import secrets
    from datetime import timedelta
    from app.models.studio import Link, VerificationCode
    from app.services.accounts import code_hash

    result = (
        db.query(Link, VerificationCode)
        .join(VerificationCode, VerificationCode.link == Link.digest)
        .filter(
            Link.email == data.email,
            Link.purpose == "verify",
            Link.used.is_(False),
            Link.created > now() - timedelta(minutes=10),
        )
        .order_by(Link.created.desc())
        .with_for_update()
        .first()
    )
    invalid = HTTPException(
        400,
        "Invalid or expired code. Use the verification link or request a new email.",
    )
    if not result:
        raise invalid
    link, record = result
    if record.attempts >= 5:
        raise invalid
    if not secrets.compare_digest(record.code_hash, code_hash(link.digest, data.code)):
        record.attempts += 1
        db.commit()
        raise invalid
    u = db.query(User).filter_by(email=data.email).one_or_none()
    if not u or profile(db, u.id).blocked:
        raise invalid
    link.used = True
    profile(db, u.id).verified = True
    db.commit()
    return {"message": "Email verified. Sign in to continue."}
