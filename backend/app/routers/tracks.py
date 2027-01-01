from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session
from typing import List

from app.database.db import get_db
from app.models.user import User

from app.schemas.track import (
    TrackCreate,
    TrackUpdate,
    TrackResponse
)

from app.services.track_service import (
    create_track,
    get_user_tracks,
    get_track_by_id,
    update_track,
    delete_track
)

from app.dependencies.auth import get_current_user


router = APIRouter(
    prefix="/tracks",
    tags=["Tracks"]
)


@router.post(
    "/",
    response_model=TrackResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_track(
    data: TrackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return create_track(
        db=db,
        data=data,
        user_id=current_user.id
    )


@router.get(
    "/",
    response_model=List[TrackResponse]
)
def read_my_tracks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_tracks(
        db=db,
        user_id=current_user.id
    )


@router.get(
    "/{track_id}",
    response_model=TrackResponse
)
def read_single_track(
    track_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_track = get_track_by_id(
        db=db,
        track_id=track_id,
        user_id=current_user.id
    )

    if not existing_track:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Track not found"
        )

    return existing_track


@router.put(
    "/{track_id}",
    response_model=TrackResponse
)
def update_existing_track(
    track_id: int,
    data: TrackUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    updated_track = update_track(
        db=db,
        track_id=track_id,
        user_id=current_user.id,
        data=data
    )

    if not updated_track:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Track not found"
        )

    return updated_track


@router.delete(
    "/{track_id}"
)
def delete_existing_track(
    track_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    deleted_track = delete_track(
        db=db,
        track_id=track_id,
        user_id=current_user.id
    )

    if not deleted_track:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Track not found"
        )

    return {
        "message": "Track deleted successfully"
    }