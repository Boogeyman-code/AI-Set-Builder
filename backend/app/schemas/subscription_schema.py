from pydantic import BaseModel
from datetime import datetime


class SubscriptionResponse(BaseModel):

    plan: str

    status: str

    monthly_limit: int

    sets_used: int

    start_date: datetime | None = None

    renewal_date: datetime | None = None

    class Config:

        from_attributes = True