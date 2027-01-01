from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    DateTime
)
from sqlalchemy.sql import func

from app.database import Base


class GeneratedSet(Base):
    __tablename__ = "generated_sets"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String,
        nullable=False
    )

    event_type = Column(
        String,
        nullable=False
    )

    genre = Column(
        String,
        nullable=False
    )

    requested_duration_minutes = Column(
        Integer,
        nullable=False
    )

    estimated_duration_minutes = Column(
        Float,
        nullable=False,
        default=0
    )

    energy_level = Column(
        String,
        nullable=False,
        default="medium"
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )