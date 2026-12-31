from sqlalchemy import Column, Integer, String
from app.database.db import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    email = Column(String, unique=True, nullable=False)

    password = Column(String, nullable=False)


class LoginSession(Base):
    __tablename__ = "login_sessions"
    id = Column(String, primary_key=True)
    user_id = Column(Integer, nullable=False, index=True)
    expires = Column(Integer, nullable=False, index=True)
