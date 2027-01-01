from pydantic import BaseModel, Field
from typing import List, Optional


class GenerateSetRequest(BaseModel):
    event_type: str
    genre: str

    duration_minutes: int = Field(
        gt=0,
        le=720
    )

    energy_level: Optional[str] = "medium"


class GeneratedTrack(BaseModel):
    id: int
    title: str
    artist: str
    genre: str
    bpm: float
    musical_key: Optional[str] = None
    energy_level: int
    duration_seconds: int
    version_type: Optional[str] = None


class GeneratedSetResponse(BaseModel):
    event_type: str
    genre: str
    requested_duration_minutes: int
    estimated_duration_minutes: float

    opening: List[GeneratedTrack]
    warmup: List[GeneratedTrack]
    buildup: List[GeneratedTrack]
    peak: List[GeneratedTrack]
    closing: List[GeneratedTrack]