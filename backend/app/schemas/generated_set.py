from pydantic import (
    BaseModel,
    ConfigDict,
    Field
)
from typing import List, Optional
from datetime import datetime


class SaveGeneratedSetRequest(BaseModel):
    name: str = Field(
        min_length=1,
        max_length=150
    )

    event_type: str
    genre: str

    requested_duration_minutes: int = Field(
        gt=0,
        le=720
    )

    energy_level: Optional[str] = "medium"


class SavedGeneratedTrackResponse(BaseModel):
    track_id: int
    section: str
    position: int


class SavedGeneratedSetResponse(BaseModel):
    id: int
    name: str
    event_type: str
    genre: str
    requested_duration_minutes: int
    estimated_duration_minutes: float
    energy_level: str
    user_id: int
    created_at: datetime

    tracks: List[
        SavedGeneratedTrackResponse
    ] = []

    model_config = ConfigDict(
        from_attributes=True
    )