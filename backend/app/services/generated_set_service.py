from sqlalchemy.orm import Session

from app.models.generated_set import GeneratedSet
from app.models.generated_set_track import (
    GeneratedSetTrack
)

from app.schemas.generated_set import (
    SaveGeneratedSetRequest
)

from app.schemas.set_generator import (
    GenerateSetRequest
)

from app.services.set_generator import (
    generate_dj_set
)


SECTION_ORDER = [
    "opening",
    "warmup",
    "buildup",
    "peak",
    "closing"
]


def save_generated_set(
    db: Session,
    user_id: int,
    data: SaveGeneratedSetRequest
):
    generator_request = GenerateSetRequest(
        event_type=data.event_type,
        genre=data.genre,
        duration_minutes=(
            data.requested_duration_minutes
        ),
        energy_level=data.energy_level
    )

    generated_result = generate_dj_set(
        db=db,
        user_id=user_id,
        data=generator_request
    )

    total_tracks = sum(
        len(generated_result[section])
        for section in SECTION_ORDER
    )

    if total_tracks == 0:
        return None

    new_generated_set = GeneratedSet(
        name=data.name,
        event_type=data.event_type,
        genre=data.genre,
        requested_duration_minutes=(
            data.requested_duration_minutes
        ),
        estimated_duration_minutes=(
            generated_result[
                "estimated_duration_minutes"
            ]
        ),
        energy_level=(
            data.energy_level or "medium"
        ),
        user_id=user_id
    )

    db.add(new_generated_set)

    # Needed to obtain generated set ID
    # without committing yet.
    db.flush()

    saved_tracks = []
    global_position = 1

    for section in SECTION_ORDER:
        for track in generated_result[section]:

            set_track = GeneratedSetTrack(
                generated_set_id=(
                    new_generated_set.id
                ),
                track_id=track["id"],
                section=section,
                position=global_position
            )

            db.add(set_track)
            saved_tracks.append(set_track)

            global_position += 1

    db.commit()
    db.refresh(new_generated_set)

    return {
        "generated_set": new_generated_set,
        "tracks": saved_tracks
    }