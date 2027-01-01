from typing import Literal

from pydantic import BaseModel


class CreateOrderRequest(BaseModel):

    plan_code: Literal[
        "pro_monthly",
        "pro_yearly"
    ]


class CreateOrderResponse(BaseModel):

    order_id: str

    key_id: str

    amount: int

    currency: str

    plan_code: str

    plan_name: str

    display_price: int

    receipt: str