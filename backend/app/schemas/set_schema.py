from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator


class StrictModel(BaseModel):
    model_config = ConfigDict(
        extra="forbid", str_strip_whitespace=True, strict=True, allow_inf_nan=False
    )


class Track(StrictModel):
    title: str = Field(min_length=1, max_length=200, pattern=r"^[^\x00-\x1f]+$")
    artist: str = Field(min_length=1, max_length=200, pattern=r"^[^\x00-\x1f]+$")
    remix: str = Field(default="", max_length=120, pattern=r"^[^\x00-\x1f]*$")
    bpm: float | None = Field(default=None, ge=30, le=300)
    key: str = Field(default="", max_length=20, pattern=r"^[^\x00-\x1f]*$")
    energy: int | None = Field(default=None, ge=0, le=100)
    path: str = Field(default="", max_length=700, pattern=r"^[^\x00-\x1f]*$")

    def identity(self):
        return tuple(
            " ".join(x.casefold().split())
            for x in (self.title, self.artist, self.remix)
        )


RATES = {"Standard": 25, "Club": 30, "Festival": 35, "Quick": 40, "Rapid": 50}


class GenerateAndSaveRequest(StrictModel):
    event_type: str = Field(min_length=1, max_length=80)
    genre: str = Field(min_length=1, max_length=80)
    duration: Literal[
        "30 Minutes", "1 Hour", "2 Hours", "3 Hours", "4 Hours", "5 Hours", "6 Hours"
    ]
    crowd_type: str = Field(min_length=1, max_length=80)
    mood: str = Field(default="", max_length=80)
    energy: int = Field(default=70, ge=0, le=100)
    notes: str = Field(default="", max_length=500)
    style: Literal["Standard", "Club", "Festival", "Quick", "Rapid", "Custom"] = (
        "Standard"
    )
    rate: int = Field(default=25, ge=25, le=60)
    reserves: bool = True
    source: Literal["catalogue", "ollama", "gemini", "openai", "claude"] = "ollama"
    tracks: list[Track] = Field(default_factory=list, max_length=2000)

    @model_validator(mode="after")
    def validate_source(self):
        if bool(self.tracks) != (self.source == "catalogue"):
            raise ValueError("Choose a catalogue or AI")
        self.rate = RATES.get(self.style, self.rate)
        return self

    @property
    def minutes(self):
        return 30 if self.duration == "30 Minutes" else int(self.duration[0]) * 60

    @property
    def count(self):
        return (self.minutes * self.rate + 59) // 60

    @property
    def total(self):
        return self.count + ((self.count + 4) // 5 if self.reserves else 0)


class Edit(StrictModel):
    version: int = Field(ge=1)
    tracks: list[Track] = Field(min_length=13, max_length=432)
