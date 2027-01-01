from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.auth.jwt_handler import current_user
from app.auth.password_handler import verify_password, hash_password
from app.models.user import LoginSession
from app.schemas.user_schema import UserResponse, ChangePassword

router = APIRouter(prefix="/users")


@router.get("/me", response_model=UserResponse)
def me(user=Depends(current_user)):
    return user


@router.post("/logout", status_code=204)
def logout(request: Request, user=Depends(current_user), db: Session = Depends(get_db)):
    db.delete(request.state.login)
    db.commit()


@router.put("/password", status_code=204)
def change(
    data: ChangePassword, user=Depends(current_user), db: Session = Depends(get_db)
):
    if not verify_password(data.current, user.password):
        raise HTTPException(400, "Incorrect current password")
    user.password = hash_password(data.replacement)
    db.query(LoginSession).filter_by(user_id=user.id).delete()
    db.commit()
