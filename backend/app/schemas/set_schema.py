from pydantic import BaseModel, ConfigDict

class SetGenerateRequest(BaseModel):

    event_type: str
    genre: str
    duration: str
    crowd_type: str

    model_config = ConfigDict(populate_by_name=True)


class SetGenerateResponse(BaseModel):

    opening: list[str]
    warmup: list[str]
    peak_hour: list[str]
    closing: list[str]

class SaveSetRequest(BaseModel):

    user_id: int
    event_type: str
    genre: str
    duration: str
    crowd_type: str
    generated_set: str


class SaveSetResponse(BaseModel):

    id: int
    message: str

class SetResponse(BaseModel):

    id: int
    user_id: int
    event_type: str
    genre: str
    duration: str
    crowd_type: str
    generated_set: str

    class Config:
        from_attributes = True


class GenerateAndSaveRequest(BaseModel):

    user_id: int
    event_type: str
    genre: str
    duration: str
    crowd_type: str