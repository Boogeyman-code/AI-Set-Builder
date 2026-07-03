from fastapi import FastAPI

from app.database.db import engine, Base

from app.models.user import User
from app.models.set import Set

from app.routers import auth
from app.routers import users, sets
from app.routers import dashboard
from app.routers import payments

from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="AI DJ Set Builder API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(users.router)
app.include_router(auth.router)
app.include_router(sets.router)
app.include_router(dashboard.router)
app.include_router(payments.router)

# Create all tables
Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {
        "message": "Backend Running Successfully"
    }