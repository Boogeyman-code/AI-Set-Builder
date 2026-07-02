from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.ai_engine.set_generator import generate_dj_set as generate_ai_set

from app.schemas.set_schema import (
    SetGenerateRequest,
    SetGenerateResponse,
    SaveSetRequest,
    SaveSetResponse,
    SetResponse,
    GenerateAndSaveRequest
)

from app.services.set_service import (
    generate_dj_set,
    save_set,
    get_user_sets,
    delete_set,
    generate_and_save_set
)

router = APIRouter(
    prefix="/sets",
    tags=["DJ Sets"]
)

@router.post(
    "/save",
    response_model=SaveSetResponse
)
def save_generated_set(
    request: SaveSetRequest,
    db: Session = Depends(get_db)
):

    saved_set = save_set(
        db,
        request
    )

    return {
        "id": saved_set.id,
        "message": "Set saved successfully"
    }

@router.post(
    "/generate",
    response_model=SetGenerateResponse
)
def generate_set(
    request: SetGenerateRequest
):

    return generate_dj_set(request)

@router.get(
    "/my-sets/{user_id}",
    response_model=list[SetResponse]
)
def my_sets(
    user_id: int,
    db: Session = Depends(get_db)
):

    return get_user_sets(
        db,
        user_id
    )

@router.delete(
    "/{set_id}"
)
def remove_set(
    set_id: int,
    db: Session = Depends(get_db)
):

    deleted = delete_set(
        db,
        set_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Set not found"
        )

    return {
        "message": "Set deleted successfully"
    }

@router.post(
    "/generate-ai"
)
def ai_set(
    request: SetGenerateRequest
):
    
    return generate_ai_set(request)


@router.post("/generate-and-save")
def generate_and_save(
    request: GenerateAndSaveRequest,
    db: Session = Depends(get_db)
):

    ai_result = generate_ai_set(
        request
    )

    saved_set = generate_and_save_set(
        db,
        request,
        str(ai_result)
    )

    return {

        "set_id": saved_set.id,

        "message": "AI Set Generated And Saved",

        "generated_set": ai_result
    }