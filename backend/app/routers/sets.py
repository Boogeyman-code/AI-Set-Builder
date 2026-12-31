from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.auth.jwt_handler import current_user
from app.models.user import User
from app.models.set import Set
from app.schemas.set_schema import GenerateAndSaveRequest
from app.ai_engine.set_generator import generate_dj_set
from app.services.subscription_service import (
    get_or_create_subscription,
    can_generate_set,
    increment_usage,
    get_usage_details,
)

router = APIRouter(prefix="/sets")


@router.get("/")
@router.get("/my-sets/{user_id}")
def library(
    user_id: int | None = None,
    user=Depends(current_user),
    db: Session = Depends(get_db),
):
    if user_id is not None and user_id != user.id:
        raise HTTPException(404, "Library not found")
    return db.query(Set).filter_by(user_id=user.id).order_by(Set.id.desc()).all()


def owned(db, uid, sid):
    item = db.query(Set).filter_by(user_id=uid, id=sid).first()
    if not item:
        raise HTTPException(404, "Set not found")
    return item


@router.get("/{set_id}")
def detail(set_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    return owned(db, user.id, set_id)


@router.delete("/{set_id}", status_code=204)
def remove(set_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    db.delete(owned(db, user.id, set_id))
    db.commit()


@router.post("/generate-and-save")
def generate(
    data: GenerateAndSaveRequest,
    user=Depends(current_user),
    db: Session = Depends(get_db),
):
    # Serialize concurrent generation for this account on PostgreSQL.
    db.query(User).filter_by(id=user.id).with_for_update(nowait=True).one()
    sub = get_or_create_subscription(db, user.id)
    if not can_generate_set(sub):
        raise HTTPException(
            403,
            "No generations remaining on this plan. Your library is still available.",
        )
    result = generate_dj_set(data)
    item = Set(
        user_id=user.id,
        generated_set=result,
        **data.model_dump(include={"event_type", "genre", "duration", "crowd_type"}),
    )
    db.add(item)
    increment_usage(sub)
    db.flush()
    response = dict(
        set_id=item.id, generated_set=result, subscription=get_usage_details(sub)
    )
    db.commit()
    return response
