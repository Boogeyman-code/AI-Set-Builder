from sqlalchemy.orm import Session

from app.models.user import User
from app.models.subscription import Subscription

from app.auth.password_handler import (
    hash_password,
    verify_password
)


def create_user(
    db: Session,
    user
):

    existing_user = (
        db.query(User)
        .filter(
            User.email == user.email
        )
        .first()
    )

    if existing_user:
        return None


    new_user = User(
        name=user.name,
        email=user.email,
        password=hash_password(
            user.password
        )
    )

    db.add(new_user)

    # We need the generated user ID
    # before creating subscription.
    db.flush()


    subscription = Subscription(
        user_id=new_user.id,
        plan="Free",
        status="Active",
        monthly_limit=1,
        sets_used=0
    )

    db.add(subscription)

    db.commit()

    db.refresh(new_user)

    return new_user


def authenticate_user(
    db: Session,
    email: str,
    password: str
):

    user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if not user:
        return None

    if not verify_password(
        password,
        user.password
    ):
        return None

    return user