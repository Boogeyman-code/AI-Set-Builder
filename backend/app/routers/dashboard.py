from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.db import get_db

from app.models.set import Set
from app.models.user import User

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/")
def get_dashboard(
    db: Session = Depends(get_db)
):

    total_sets = db.query(func.count(Set.id)).scalar()

    recent_sets = (
        db.query(Set)
        .order_by(Set.id.desc())
        .limit(5)
        .all()
    )

    return {
        "total_sets": total_sets,
        "saved_sets": total_sets,
        "subscription": "Free",
        "ai_usage_today": total_sets,
        "recent_sets": [
            {
                "id": s.id,
                "event_type": s.event_type,
                "genre": s.genre,
                "duration": s.duration
            }
            for s in recent_sets
        ]
    }