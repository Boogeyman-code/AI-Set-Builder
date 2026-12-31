from app.ai_engine.set_generator import providers
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.set import Set
from app.auth.jwt_handler import current_user
from app.services.subscription_service import (
    get_or_create_subscription,
    get_usage_details,
    can_generate_set,
)

router = APIRouter(prefix="/dashboard")


@router.get("/")
def dashboard(user=Depends(current_user), db: Session = Depends(get_db)):
    items = db.query(Set.id, Set.genre, Set.event_type, Set.duration).filter_by(
        user_id=user.id
    )
    sub = get_or_create_subscription(db, user.id)
    return dict(
        name=user.name,
        providers=providers(),
        total_sets=items.count(),
        usage=get_usage_details(sub),
        available=can_generate_set(sub),
        recent_sets=[
            dict(id=s.id, event_type=s.event_type, genre=s.genre, duration=s.duration)
            for s in items.order_by(Set.id.desc()).limit(5)
        ],
    )
