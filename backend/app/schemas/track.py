from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime


class TrackCreate(BaseModel):
    title: str
    artist: str
    genre: str

    bpm: float = Field(
        gt=0,
        le=300
    )

    musical_key: Optional[str] = None

    energy_level: int = Field(
        ge=1,
        le=10
    )

    duration_seconds: int = Field(
        gt=0
    )

    version_type: Optional[str] = "Original"


class TrackUpdate(BaseModel):
    title: Optional[str] = None
    artist: Optional[str] = None
    genre: Optional[str] = None

    bpm: Optional[float] = Field(
        default=None,
        gt=0,
        le=300
    )

    musical_key: Optional[str] = None

    energy_level: Optional[int] = Field(
        default=None,
        ge=1,
        le=10
    )

    duration_seconds: Optional[int] = Field(
        default=None,
        gt=0
    )

    version_type: Optional[str] = None


class TrackResponse(BaseModel):
    id: int
    title: str
    artist: str
    genre: str
    bpm: float
    musical_key: Optional[str]
    energy_level: int
    duration_seconds: int
    version_type: Optional[str]
    user_id: int
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )