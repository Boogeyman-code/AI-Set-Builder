from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.user import User

from app.schemas.set_generator import (
    GenerateSetRequest,
    GeneratedSetResponse
)
from app.schemas.generated_set import (
    SaveGeneratedSetRequest
)

from app.services.set_generator import (
    generate_dj_set
)

from app.dependencies.auth import (
    get_current_user
)


router = APIRouter(
    prefix="/set-generator",
    tags=["Set Generator"]
)


@router.post(
    "/generate",
    response_model=GeneratedSetResponse
)
def generate_set(
    data: GenerateSetRequest,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user
    )
):

    result = generate_dj_set(
        db=db,
        user_id=current_user.id,
        data=data
    )

    total_tracks = (
        len(result["opening"])
        + len(result["warmup"])
        + len(result["buildup"])
        + len(result["peak"])
        + len(result["closing"])
    )

    if total_tracks == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "No matching tracks found "
                "in your library"
            )
        )

    return result

@router.post("/generate-and-save")
def generate_and_save_set(
    data: SaveGeneratedSetRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):
    result = save_generated_set(
        db=db,
        user_id=current_user.id,
        data=data
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "No matching tracks found "
                "in your library"
            )
        )

    generated_set = result[
        "generated_set"
    ]

    saved_tracks = result["tracks"]

    return {
        "id": generated_set.id,
        "name": generated_set.name,
        "event_type": (
            generated_set.event_type
        ),
        "genre": generated_set.genre,
        "requested_duration_minutes": (
            generated_set
            .requested_duration_minutes
        ),
        "estimated_duration_minutes": (
            generated_set
            .estimated_duration_minutes
        ),
        "energy_level": (
            generated_set.energy_level
        ),
        "user_id": generated_set.user_id,
        "created_at": (
            generated_set.created_at
        ),
        "tracks": [
            {
                "track_id": item.track_id,
                "section": item.section,
                "position": item.position
            }
            for item in saved_tracks
        ]
    }