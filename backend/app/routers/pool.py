from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, UploadFile, Form
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, ConfigDict
from app.database.db import get_db
from app.auth.jwt_handler import current_user, producer
from app.services.accounts import profile, storage, audit
from app.services.media import save_release, package, stream
from app.models.studio import Release, Acquisition, Star, Member
from app.services.subscription_service import lock, entitlement

router = APIRouter(prefix="/pool")
DB = Annotated[object, Depends(get_db)]
DJ = Annotated[object, Depends(current_user)]
Producer = Annotated[object, Depends(producer)]


class Metadata(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    title: str = Field(min_length=1, max_length=140)
    artist: str = Field(min_length=1, max_length=100)
    genre: str = Field(min_length=1, max_length=60)
    remix: str = Field(default="", max_length=100)
    bpm: int = Field(ge=30, le=300)
    key: str = Field(min_length=1, max_length=16)
    energy: int = Field(ge=0, le=100)
    price: int = Field(ge=0, le=499)
    exclusive: bool = False
    beta_allowed: bool = False
    rights: str = Field(min_length=12, max_length=1500)


def info(r, private=False):
    result = {
        k: getattr(r, k)
        for k in (
            "id",
            "title",
            "artist",
            "genre",
            "remix",
            "bpm",
            "key",
            "energy",
            "price",
            "exclusive",
            "beta_allowed",
            "status",
            "created",
        )
    }
    result["credits"] = r.cost
    if private:
        result.update(note=r.note, rights=r.rights, owner=r.user_id)
    return result


def history(a):
    return dict(
        id=a.id,
        track=a.release_id,
        price=a.price,
        credits=a.credits,
        paise=a.earnings_paise,
        beta=a.beta,
        created=a.created,
    )


@router.post("/producer")
def enroll(user: DJ, db: DB):
    m = profile(db, user.id)
    m.producer = True
    audit(db, user.id, "Producer profile activated")
    db.commit()
    return {"producer": True}


@router.get("/studio")
def studio(user: DJ, db: DB):
    if not profile(db, user.id).producer:
        return {"enrolled": False}
    releases = db.query(Release).filter_by(user_id=user.id).order_by(Release.id.desc())
    sales = (
        db.query(Acquisition)
        .filter_by(producer=user.id)
        .order_by(Acquisition.id.desc())
    )
    return dict(
        enrolled=True,
        releases=[info(r, True) for r in releases],
        ledger=[history(a) for a in sales],
    )


@router.post("/upload")
def upload(
    user: Producer,
    db: DB,
    audio: UploadFile,
    proof: UploadFile,
    metadata: str = Form(max_length=5000),
):
    try:
        data = Metadata.model_validate_json(metadata)
    except ValueError:
        raise HTTPException(
            422,
            "Check title, artist, genre, price ₹0–499, BPM 30–300, key, energy and rights statement.",
        ) from None
    if any(
        any(ord(c) < 32 for c in value)
        for value in [data.title, data.artist, data.remix, data.key, data.genre]
    ):
        raise HTTPException(422, "Use single-line metadata.")
    record = Release(user_id=user.id, **data.model_dump())
    save_release(db, record, audio, proof)
    return info(record, True)


@router.post("/withdraw/{rid}")
def withdraw(rid: int, user: Producer, db: DB):
    r = db.query(Release).filter_by(id=rid, user_id=user.id).with_for_update().first()
    if not r:
        raise HTTPException(404, "Release unavailable.")
    r.status = "Withdrawn"
    audit(db, user.id, f"Withdrew release {rid}")
    db.commit()
    return {"status": r.status}


def visible(db):
    return (
        db.query(Release)
        .join(Member, Member.user_id == Release.user_id)
        .filter(Release.status == "Approved", Member.blocked.is_(False))
    )


def playable(db, rid, user):
    r = db.get(Release, rid)
    if not r or (
        r.user_id != user.id
        and not profile(db, user.id).admin
        and not visible(db).filter(Release.id == rid).first()
    ):
        raise HTTPException(404, "Release unavailable.")
    return r


@router.get("/preview/{rid}")
def preview(rid: int, user: DJ, db: DB):
    r = playable(db, rid, user)
    path = storage() / (r.audio + ".preview.mp3")
    if not path.is_file():
        raise HTTPException(404, "Preview unavailable.")
    return FileResponse(path, media_type="audio/mpeg")


@router.post("/star/{rid}")
def star(rid: int, user: DJ, db: DB):
    playable(db, rid, user)
    row = db.get(Star, (user.id, rid))
    if row:
        db.delete(row)
    else:
        db.add(Star(user_id=user.id, release_id=rid))
    db.commit()
    return {"saved": not row}


@router.get("/")
def pool(user: DJ, db: DB):
    period, usage = entitlement(db, user.id)
    saved = {s.release_id for s in db.query(Star).filter_by(user_id=user.id)}
    orders = (
        db.query(Acquisition)
        .filter_by(user_id=user.id)
        .order_by(Acquisition.id.desc())
        .all()
    )
    owned = {
        a.release_id
        for a in orders
        if not a.beta or (usage["beta"] and a.period == period.id)
    }
    return dict(
        usage=usage,
        history=[history(a) for a in orders],
        releases=[
            dict(
                **info(r),
                star=r.id in saved,
                owned=r.id in owned,
                mine=r.user_id == user.id,
            )
            for r in visible(db).order_by(Release.id.desc())
        ],
    )


class Selection(BaseModel):
    ids: list[int] = Field(min_length=1, max_length=65)
    expected: int = Field(ge=0)
    period: int | None


@router.post("/download")
def acquire(data: Selection, user: DJ, db: DB):
    # A successful acquisition is a durable licence. HTTP retries stream the same files.
    lock(db, user.id)
    period, usage = entitlement(db, user.id)
    if data.period != usage["period"]:
        raise HTTPException(409, "Plan changed. Refresh your library.")
    ids = set(data.ids)
    if len(ids) > 1 and usage["plan"] not in ("Pro", "Elite", "Ultimate"):
        raise HTTPException(403, "ZIP requires Pro or higher.")
    items = (
        visible(db)
        .filter(Release.id.in_(ids))
        .order_by(Release.id)
        .with_for_update(of=Release)
        .all()
    )
    if len(items) != len(ids):
        raise HTTPException(404, "A release is unavailable.")
    existing = (
        db.query(Acquisition)
        .filter(Acquisition.user_id == user.id, Acquisition.release_id.in_(ids))
        .all()
    )
    paid = {a.release_id for a in existing if not a.beta}
    trials = {a.release_id: a for a in existing if a.beta and a.period == period.id}
    new = []
    for r in items:
        if r.id in paid or r.user_id == user.id:
            continue
        if usage["beta"]:
            if not r.beta_allowed:
                raise HTTPException(
                    403, "This release is not cleared for beta downloads."
                )
            if r.id in trials and trials[r.id].period == period.id:
                continue
        if r.exclusive and usage["plan"] not in ("Pro", "Elite", "Ultimate"):
            raise HTTPException(403, "Exclusive releases require Pro or higher.")
        new.append(r)
    cost = sum(r.cost for r in new)
    if cost != data.expected:
        raise HTTPException(409, "Credit total changed. Refresh before confirming.")
    if cost > usage["credits"]:
        raise HTTPException(409, "Insufficient credits. No credits deducted.")
    fp, name = package(items)
    try:
        if cost:
            period.spent += cost
        for r in new:
            db.add(
                Acquisition(
                    user_id=user.id,
                    producer=r.user_id,
                    release_id=r.id,
                    scope=str(period.id) if usage["beta"] else "owned",
                    period=usage["period"],
                    beta=usage["beta"],
                    credits=r.cost,
                    price=r.price,
                    earnings_paise=0 if usage["beta"] else r.price * 80,
                )
            )
        db.commit()
    except Exception:
        fp.close()
        raise
    return stream(fp, name)
