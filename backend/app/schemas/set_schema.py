from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class GenerateAndSaveRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, strict=True)
    event_type: str = Field(min_length=1, max_length=80)
    genre: str = Field(min_length=1, max_length=80)
    duration: Literal[
        "30 Minutes", "1 Hour", "2 Hours", "3 Hours", "4 Hours", "6 Hours"
    ]
    crowd_type: str = Field(min_length=1, max_length=80)
    mood: str = Field(default="", max_length=80)
    energy: int = Field(default=70, ge=0, le=100)
    notes: str = Field(default="", max_length=500)
