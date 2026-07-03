from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime

from app.database.db import Base


class Subscription(Base):

    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    plan = Column(String, default="Free")

    status = Column(String, default="Active")

    monthly_limit = Column(Integer, default=3)

    sets_used = Column(Integer, default=0)

    payment_id = Column(String, nullable=True)

    start_date = Column(DateTime, default=datetime.utcnow)

    renewal_date = Column(DateTime, nullable=True)