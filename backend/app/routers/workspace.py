import json
import secrets
from typing import Literal
from fastapi import APIRouter, HTTPException
from pydantic import Field, BaseModel
from app.auth.password_handler import verify_password, hash_password
from app.models.set import Set
from app.models.user import LoginSession
from app.models.studio import (
    Reply,
    Preferences,
    Release,
    Link,
    Pass,
    Acquisition,
    Star,
    Feedback,
)
from app.routers.pool import DJ, DB, history, info
from app.schemas.set_schema import StrictModel
from app.services.accounts import profile
from app.services.subscription_service import lock, entitlement

router = APIRouter(prefix="/users")


class Defaults(StrictModel):
    genre: str = Field(max_length=80)
    event_type: str = Field(max_length=80)
    crowd_type: str = Field(max_length=80)
    mood: str = Field(max_length=80)
    energy: int = Field(ge=0, le=100)
    style: Literal["Standard", "Club", "Festival", "Quick", "Rapid", "Custom"]
    rate: int = Field(ge=25, le=60)
    duration: Literal[
        "30 Minutes", "1 Hour", "2 Hours", "3 Hours", "4 Hours", "5 Hours", "6 Hours"
    ]


def defaults(db, uid):
    row = db.get(Preferences, uid)
    return json.loads(row.settings) if row else {}


@router.put("/preferences")
def remember(data: Defaults, user: DJ, db: DB):
    db.merge(Preferences(user_id=user.id, settings=data.model_dump_json()))
    db.commit()
    return data


@router.get("/export")
def export(user: DJ, db: DB):
    def rows(model):
        return db.query(model).filter_by(user_id=user.id).all()

    return dict(
        name=user.name,
        email=user.email,
        preferences=defaults(db, user.id),
        usage=entitlement(db, user.id)[1],
        sets=rows(Set),
        feedback=rows(Feedback),
        replies=db.query(Reply)
        .join(Feedback)
        .filter(Feedback.user_id == user.id)
        .all(),
        favourites=[s.release_id for s in rows(Star)],
        downloads=[history(a) for a in rows(Acquisition)],
        releases=[info(r, True) for r in rows(Release)],
        earnings=[
            history(a) for a in db.query(Acquisition).filter_by(producer=user.id)
        ],
    )


class Close(BaseModel):
    password: str = Field(min_length=1, max_length=72)
    confirm: Literal["DELETE"]


@router.post("/close", status_code=204)
def close(data: Close, user: DJ, db: DB):
    lock(db, user.id)
    if len(data.password.encode()) > 72 or not verify_password(
        data.password, user.password
    ):
        raise HTTPException(400, "Check your password.")
    member = profile(db, user.id)
    if member.admin or db.query(Release).filter_by(user_id=user.id).first():
        raise HTTPException(
            409,
            "Admin and release accounts need manual review. File an Account ticket in Help.",
        )
    db.query(Reply).filter(
        Reply.ticket.in_(db.query(Feedback.id).filter_by(user_id=user.id))
    ).delete(synchronize_session=False)
    for model in (LoginSession, Set, Star, Preferences, Feedback):
        db.query(model).filter_by(user_id=user.id).delete()
    db.query(Link).filter_by(email=user.email).delete()
    db.query(Pass).filter_by(user_id=user.id).update({"revoked": True})
    member.blocked = True
    member.verified = False
    user.email = secrets.token_hex(24) + "@deleted.invalid"
    user.name = "Deleted account"
    user.password = hash_password(secrets.token_hex(24))
    db.commit()
