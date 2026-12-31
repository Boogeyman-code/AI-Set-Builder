from sqlalchemy.orm import Session

from app.models.subscription import Subscription


FREE_PLAN = "Free"

UNLIMITED_PLANS = {"Pro Monthly", "Pro Yearly"}


def get_or_create_subscription(db: Session, user_id: int):

    subscription = (
        db.query(Subscription).filter(Subscription.user_id == user_id).first()
    )

    if subscription:
        return subscription

    subscription = Subscription(
        user_id=user_id, plan=FREE_PLAN, status="Active", monthly_limit=1, sets_used=0
    )

    db.add(subscription)

    db.flush()

    return subscription


def can_generate_set(subscription):

    from datetime import datetime, timezone

    if subscription.renewal_date and subscription.renewal_date <= datetime.now(
        timezone.utc
    ).replace(tzinfo=None):
        return False
    if subscription.status != "Active":
        return False

    if subscription.plan in UNLIMITED_PLANS:
        return True

    if subscription.plan == FREE_PLAN:
        return subscription.sets_used < 1

    return False


def increment_usage(subscription):

    if subscription.plan in UNLIMITED_PLANS:
        return

    subscription.sets_used += 1


def get_usage_details(subscription):

    if subscription.plan in UNLIMITED_PLANS:
        return {
            "plan": subscription.plan,
            "used": subscription.sets_used,
            "limit": -1,
            "remaining": -1,
            "limit_type": "unlimited",
        }

    remaining = max(0, 1 - subscription.sets_used)

    return {
        "plan": subscription.plan,
        "used": subscription.sets_used,
        "limit": 1,
        "remaining": remaining,
        "limit_type": "lifetime",
    }
