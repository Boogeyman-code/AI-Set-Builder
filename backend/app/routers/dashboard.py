from app.routers.workspace import defaults
from app.models.studio import Acquisition, Release, Feedback
from app.ai_engine.set_generator import providers
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.set import Set
from app.auth.jwt_handler import current_user
from app.services.subscription_service import entitlement
from app.services.accounts import profile

router = APIRouter(prefix="/dashboard")


@router.get("/")
def dashboard(user=Depends(current_user), db: Session = Depends(get_db)):
    items = db.query(Set.id, Set.genre, Set.event_type, Set.duration).filter_by(
        user_id=user.id
    )
    _, usage = entitlement(db, user.id)
    m = profile(db, user.id)
    return dict(
        name=user.name,
        preferences=defaults(db, user.id),
        notices=[
            f"Release #{r.id} · {r.status}"
            for r in db.query(Release)
            .filter_by(user_id=user.id)
            .order_by(Release.id.desc())
            .limit(5)
        ]
        + [
            f"Track #{a.release_id} · {a.created.date()} · ₹{a.earnings_paise / 100:.2f} accrued"
            for a in db.query(Acquisition)
            .filter_by(producer=user.id)
            .order_by(Acquisition.id.desc())
            .limit(5)
        ]
        + [
            f"Report #{f.id} · {f.status}"
            for f in db.query(Feedback)
            .filter_by(user_id=user.id)
            .order_by(Feedback.id.desc())
            .limit(5)
        ],
        providers=providers(),
        total_sets=items.count(),
        usage=usage,
        admin=m.admin,
        producer=m.producer,
        available=usage["remaining"] > 0,
        recent_sets=[
            dict(id=s.id, event_type=s.event_type, genre=s.genre, duration=s.duration)
            for s in items.order_by(Set.id.desc()).limit(5)
        ],
    )
