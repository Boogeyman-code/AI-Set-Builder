from sqlalchemy.orm import Session
from typing import Optional

from app.models.track import Track
from app.schemas.track import (
    TrackCreate,
    TrackUpdate
)


def create_track(
    db: Session,
    data: TrackCreate,
    user_id: int
):
    new_track = Track(
        title=data.title,
        artist=data.artist,
        genre=data.genre,
        bpm=data.bpm,
        musical_key=data.musical_key,
        energy_level=data.energy_level,
        duration_seconds=data.duration_seconds,
        version_type=data.version_type,
        user_id=user_id
    )

    db.add(new_track)
    db.commit()
    db.refresh(new_track)

    return new_track


def get_user_tracks(
    db: Session,
    user_id: int
):
    return (
        db.query(Track)
        .filter(
            Track.user_id == user_id
        )
        .order_by(
            Track.created_at.desc()
        )
        .all()
    )


def get_track_by_id(
    db: Session,
    track_id: int,
    user_id: int
) -> Optional[Track]:
    return (
        db.query(Track)
        .filter(
            Track.id == track_id,
            Track.user_id == user_id
        )
        .first()
    )


def update_track(
    db: Session,
    track_id: int,
    user_id: int,
    data: TrackUpdate
):
    existing_track = get_track_by_id(
        db=db,
        track_id=track_id,
        user_id=user_id
    )

    if not existing_track:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(
            existing_track,
            field,
            value
        )

    db.commit()
    db.refresh(existing_track)

    return existing_track


def delete_track(
    db: Session,
    track_id: int,
    user_id: int
):
    existing_track = get_track_by_id(
        db=db,
        track_id=track_id,
        user_id=user_id
    )

    if not existing_track:
        return None

    db.delete(existing_track)
    db.commit()

    return existing_track