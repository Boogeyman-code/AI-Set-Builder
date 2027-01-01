from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    ForeignKey,
    DateTime
)
from sqlalchemy.sql import func

from app.database.db import Base


class Track(Base):
    __tablename__ = "tracks"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    title = Column(
        String,
        nullable=False
    )

    artist = Column(
        String,
        nullable=False
    )

    genre = Column(
        String,
        nullable=False,
        index=True
    )

    bpm = Column(
        Float,
        nullable=False
    )

    musical_key = Column(
        String,
        nullable=True
    )

    energy_level = Column(
        Integer,
        nullable=False
    )

    duration_seconds = Column(
        Integer,
        nullable=False
    )

    version_type = Column(
        String,
        nullable=True,
        default="Original"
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