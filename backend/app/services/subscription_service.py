from datetime import timedelta
import calendar
from fastapi import HTTPException
from app.models.subscription import Subscription
from app.models.studio import Pass, now
from app.models.user import User
from app.services.payment_service import PLANS


def lock(db, uid):
    return db.query(User).filter_by(id=uid).with_for_update().one()


def active(db, uid):
    t = now()
    return (
        db.query(Pass)
        .filter_by(user_id=uid, revoked=False)
        .filter(Pass.start <= t, Pass.end > t)
        .order_by(Pass.id.desc())
        .first()
    )


def month(start, n):
    index = start.month - 1 + n
    year = start.year + index // 12
    m = index % 12 + 1
    return start.replace(
        year=year, month=m, day=min(start.day, calendar.monthrange(year, m)[1])
    )


def grant(db, uid, tier, issuer, beta=True, days=30, months=1):
    lock(db, uid)
    t = now()
    if tier not in PLANS or tier == "Free":
        raise HTTPException(422, "Choose a paid tier for this pass.")
    if (
        db.query(Pass)
        .filter_by(user_id=uid, revoked=False)
        .filter(Pass.end > t)
        .first()
    ):
        raise HTTPException(
            409, "An active pass already exists. Revoke it before replacing it."
        )
    for i in range(months):
        db.add(
            Pass(
                user_id=uid,
                tier=tier,
                issuer=issuer,
                beta=beta,
                start=month(t, i),
                end=t + timedelta(days=days) if beta else month(t, i + 1),
            )
        )
    db.flush()


def entitlement(db, uid):
    period = active(db, uid)
    if period:
        prior = (
            db.query(Pass)
            .filter_by(user_id=uid, end=period.start, revoked=False, beta=False)
            .first()
        )
        carry = (
            max(
                0,
                min(
                    PLANS[prior.tier][4],
                    PLANS[prior.tier][4] + prior.rollover - prior.spent,
                ),
            )
            if prior and not period.beta
            else 0
        )
        period.rollover = carry
        tier = period.tier
        limit, credits = PLANS[tier][3:]
        used = period.used
        return period, dict(
            plan=tier,
            limit=limit,
            used=used,
            remaining=max(0, limit - used),
            credits=credits + carry - period.spent,
            rollover=carry,
            beta=period.beta,
            expires=period.end,
            period=period.id,
        )
    free = db.query(Subscription).filter_by(user_id=uid).first()
    if not free:
        free = Subscription(user_id=uid, sets_used=0)
        db.add(free)
    used = free.sets_used or 0
    return free, dict(
        plan="Free",
        limit=1,
        used=used,
        remaining=max(0, 1 - used),
        credits=0,
        rollover=0,
        beta=False,
        expires=None,
        period=None,
    )
