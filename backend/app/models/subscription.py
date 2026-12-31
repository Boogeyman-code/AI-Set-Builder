from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime, UTC

from app.database.db import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    plan = Column(String, default="Free")

    status = Column(String, default="Active")

    monthly_limit = Column(Integer, default=1)

    sets_used = Column(Integer, default=0)

    payment_id = Column(String, nullable=True)

    start_date = Column(
        DateTime, default=lambda: datetime.now(UTC).replace(tzinfo=None)
    )

    renewal_date = Column(DateTime, nullable=True)
