from fastapi import APIRouter

from app.services.payment_service import get_plans


router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


@router.get("/plans")
def plans():

    return get_plans()