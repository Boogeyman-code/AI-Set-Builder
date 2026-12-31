from datetime import datetime, UTC
from sqlalchemy import (
    Column as C,
    Integer as I,
    String as S,
    Boolean as B,
    DateTime as D,
    ForeignKey,
    UniqueConstraint,
)
from app.database.db import Base


def now():
    return datetime.now(UTC).replace(tzinfo=None)


def owner():
    return C(I, ForeignKey("users.id"), index=True, nullable=False)


class Member(Base):
    __tablename__ = "members"
    user_id = C(I, ForeignKey("users.id"), primary_key=True)
    verified = C(B, default=False, nullable=False)
    blocked = C(B, default=False, nullable=False)
    admin = C(B, default=False, nullable=False)
    producer = C(B, default=False, nullable=False)
    joined = C(D, default=now)
    last_login = C(D)


class Link(Base):
    __tablename__ = "mail_links"
    digest = C(S, primary_key=True)
    email = C(S, index=True)
    purpose = C(S)
    expires = C(D)
    created = C(D, default=now)
    used = C(B, default=False)
    tier = C(S)
    days = C(I)


class Pass(Base):
    __tablename__ = "access_periods"
    id = C(I, primary_key=True)
    user_id = owner()
    tier = C(S, nullable=False)
    start = C(D, nullable=False)
    end = C(D, nullable=False)
    beta = C(B, nullable=False)
    revoked = C(B, default=False)
    used = C(I, default=0)
    spent = C(I, default=0)
    rollover = C(I, default=0)
    issuer = C(S)


class Feedback(Base):
    __tablename__ = "tester_feedback"
    id = C(I, primary_key=True)
    user_id = owner()
    kind = C(S)
    rating = C(I)
    message = C(S)
    budget = C(I)
    status = C(S, default="New")
    created = C(D, default=now)


class Release(Base):
    __tablename__ = "releases"
    id = C(I, primary_key=True)
    user_id = owner()
    title = C(S, nullable=False)
    artist = C(S, nullable=False)
    genre = C(S)
    remix = C(S)
    bpm = C(I)
    key = C(S)
    energy = C(I)
    price = C(I, nullable=False)
    exclusive = C(B, default=False)
    beta_allowed = C(B, default=False)
    rights = C(S, nullable=False)
    evidence = C(S)
    audio = C(S, unique=True, nullable=False)
    status = C(S, default="Pending", index=True)
    note = C(S, default="")
    created = C(D, default=now)

    @property
    def cost(self):
        return (self.price + 49) // 50


class Acquisition(Base):
    __tablename__ = "acquisitions"
    __table_args__ = (UniqueConstraint("user_id", "release_id", "scope"),)
    id = C(I, primary_key=True)
    user_id = owner()
    producer = C(I, ForeignKey("users.id"), index=True)
    release_id = C(I, ForeignKey("releases.id"), nullable=False)
    period = C(I, ForeignKey("access_periods.id"))
    scope = C(S, nullable=False)
    beta = C(B, nullable=False)
    credits = C(I, nullable=False)
    price = C(I, nullable=False)
    earnings_paise = C(I, nullable=False)
    created = C(D, default=now)


class Star(Base):
    __tablename__ = "favorites"
    user_id = C(I, ForeignKey("users.id"), primary_key=True)
    release_id = C(I, ForeignKey("releases.id"), primary_key=True)


class Activity(Base):
    __tablename__ = "studio_activity"
    id = C(I, primary_key=True)
    user_id = owner()
    action = C(S)
    created = C(D, default=now)


class Preferences(Base):
    __tablename__ = "dj_preferences"
    user_id = C(I, ForeignKey("users.id"), primary_key=True)
    settings = C(S, nullable=False)


class VerificationCode(Base):
    __tablename__ = "verification_codes"
    link = C(S, ForeignKey("mail_links.digest", ondelete="CASCADE"), primary_key=True)
    code_hash = C(S, nullable=False)
    attempts = C(I, default=0, nullable=False)


class Reply(Base):
    __tablename__ = "support_replies"
    id = C(I, primary_key=True)
    ticket = C(I, ForeignKey("tester_feedback.id", ondelete="CASCADE"), index=True)
    staff = C(B, nullable=False)
    message = C(S, nullable=False)
    created = C(D, default=now)
