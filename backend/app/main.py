from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError, OperationalError, SQLAlchemyError
from app.core.config import ORIGIN
from app.routers import (
    auth,
    users,
    sets,
    dashboard,
    payments,
    operations,
    pool,
    workspace,
)

app = FastAPI(
    title="AI DJ Set Builder", docs_url=None, redoc_url=None, openapi_url=None
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[ORIGIN],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
for module in (auth, users, sets, dashboard, payments, operations, pool, workspace):
    app.include_router(module.router)


@app.exception_handler(RequestValidationError)
async def validation(request, exc):
    return JSONResponse(
        {"detail": "Check the value for " + str(exc.errors()[0]["loc"][-1])}, 422
    )


@app.exception_handler(IntegrityError)
async def conflict(request, exc):
    return JSONResponse({"detail": "Record already exists"}, 409)


@app.exception_handler(OperationalError)
async def busy(request, exc):
    return JSONResponse({"detail": "Service busy. Please retry shortly."}, 503)


@app.middleware("http")
async def headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.update(
        {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
        }
    )
    return response


@app.get("/")
def health():
    return {"status": "ok"}


@app.get("/ready")
def ready():
    import shutil
    from sqlalchemy import select
    from app.database.db import engine
    from app.models.studio import Preferences, Release
    from app.services.accounts import storage
    from tempfile import TemporaryFile

    try:
        with engine.connect() as connection:
            for table in (Preferences, Release):
                connection.execute(select(table).limit(0))
        with TemporaryFile(dir=storage()) as f:
            f.write(b"ready")
            f.flush()
        if not shutil.which("ffmpeg"):
            raise OSError
    except (OSError, SQLAlchemyError):
        return JSONResponse({"status": "unavailable"}, 503)
    return {"status": "ready"}
