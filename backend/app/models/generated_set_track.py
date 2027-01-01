from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    UniqueConstraint
)

from app.database import Base


class GeneratedSetTrack(Base):
    __tablename__ = "generated_set_tracks"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    generated_set_id = Column(
        Integer,
        ForeignKey(
            "generated_sets.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    track_id = Column(
        Integer,
        ForeignKey("tracks.id"),
        nullable=False,
        index=True
    )

    section = Column(
        String,
        nullable=False
    )

    position = Column(
        Integer,
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "generated_set_id",
            "position",
            name="uq_generated_set_position"
        ),
    )