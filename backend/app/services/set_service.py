from app.models.set import Set
from sqlalchemy.orm import Session

import json

def generate_dj_set(data):

    return {

        "opening": [
            f"{data.genre} Intro Track",
            f"{data.genre} Energy Builder"
        ],

        "warmup": [
            f"{data.genre} Warmup Track 1",
            f"{data.genre} Warmup Track 2"
        ],

        "peak_hour": [
            f"{data.genre} Peak Hour Banger",
            f"{data.genre} Festival Mix"
        ],

        "closing": [
            f"{data.genre} Closing Anthem"
        ]
    }

def save_set(
    db: Session,
    data
):

    new_set = Set(
        user_id=data.user_id,
        event_type=data.event_type,
        genre=data.genre,
        duration=data.duration,
        crowd_type=data.crowd_type,
        generated_set=data.generated_set
    )

    db.add(new_set)
    db.commit()
    db.refresh(new_set)

    return new_set

def get_user_sets(
    db: Session,
    user_id: int
):

    return db.query(Set).filter(
        Set.user_id == user_id
    ).all()

def delete_set(
    db: Session,
    set_id: int
):

    existing_set = db.query(Set).filter(Set.id == set_id).first()

    if not existing_set:
        return False

    db.delete(existing_set)
    db.commit()

    return True

def generate_and_save_set(
    db: Session,
    data,
    ai_response
):

    new_set = Set(

        user_id=data.user_id,

        event_type=data.event_type,

        genre=data.genre,

        duration=data.duration,

        crowd_type=data.crowd_type,

        generated_set=ai_response
    )

    db.add(new_set)

    db.commit()

    db.refresh(new_set)

    return new_set