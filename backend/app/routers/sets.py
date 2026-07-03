from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session

from app.database.db import get_db

from app.ai_engine.set_generator import (
    generate_dj_set as generate_ai_set
)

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

from app.services.subscription_service import (
    get_or_create_subscription,
    can_generate_set,
    increment_usage,
    get_usage_details
)

from app.auth.jwt_handler import (
    oauth2_scheme,
    verify_token
)

from app.models.user import User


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


@router.post(
    "/generate-and-save"
)
def generate_and_save(
    request: GenerateAndSaveRequest,

    token: str = Depends(oauth2_scheme),

    db: Session = Depends(get_db)
):

    # 1. Verify JWT

    email = verify_token(token)

    if not email:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )


    # 2. Find authenticated user

    user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )


    # 3. Get subscription

    subscription = get_or_create_subscription(
        db,
        user.id
    )


    # 4. Check lifetime free limit

    if not can_generate_set(subscription):

        usage = get_usage_details(
            subscription
        )

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "message":
                    "You have used your 1 lifetime free AI DJ Set.",

                "upgrade_required": True,

                "plan": subscription.plan,

                "used": usage["used"],

                "limit": usage["limit"],

                "remaining": usage["remaining"],

                "limit_type": usage["limit_type"]
            }
        )


    try:

        # 5. Generate using existing AI/Ollama flow

        ai_result = generate_ai_set(
            request
        )


        # 6. Save against JWT-authenticated user

        saved_set = generate_and_save_set(
            db,
            request,
            str(ai_result),
            user.id
        )


        # 7. Increment free usage

        increment_usage(
            subscription
        )


        # 8. Commit save + usage together

        db.commit()

        db.refresh(saved_set)

        db.refresh(subscription)


    except HTTPException:

        db.rollback()

        raise


    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                f"AI set generation or save failed: "
                f"{str(error)}"
            )
        )


    usage = get_usage_details(
        subscription
    )


    return {

        "set_id": saved_set.id,

        "message":
            "AI Set Generated And Saved",

        "generated_set": ai_result,

        "subscription": {

            "plan": usage["plan"],

            "used": usage["used"],

            "limit": usage["limit"],

            "remaining": usage["remaining"],

            "limit_type": usage["limit_type"]

        }

    }