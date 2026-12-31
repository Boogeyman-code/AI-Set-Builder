import json
from app.schemas.set_schema import Edit
from app.services.planner import plan
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.auth.jwt_handler import current_user
from app.models.user import User
from app.models.set import Set
from app.schemas.set_schema import GenerateAndSaveRequest
from app.ai_engine.set_generator import generate_dj_set
from app.services.subscription_service import entitlement
from app.models.studio import Pass

router = APIRouter(prefix="/sets")


@router.get("/")
@router.get("/my-sets/{user_id}")
def library(
    user_id: int | None = None,
    user=Depends(current_user),
    db: Session = Depends(get_db),
):
    if user_id is not None and user_id != user.id:
        raise HTTPException(404, "Library not found")
    return [
        dict(
            id=s.id,
            event_type=s.event_type,
            genre=s.genre,
            duration=s.duration,
            crowd_type=s.crowd_type,
        )
        for s in db.query(
            Set.id, Set.event_type, Set.genre, Set.duration, Set.crowd_type
        )
        .filter(Set.user_id == user.id)
        .order_by(Set.id.desc())
    ]


def owned(db, uid, sid):
    item = db.query(Set).filter_by(user_id=uid, id=sid).first()
    if not item:
        raise HTTPException(404, "Set not found")
    return item


@router.get("/{set_id}")
def detail(set_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    return owned(db, user.id, set_id)


@router.delete("/{set_id}", status_code=204)
def remove(set_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    db.delete(owned(db, user.id, set_id))
    db.commit()


@router.post("/generate-and-save")
def generate(
    data: GenerateAndSaveRequest,
    user=Depends(current_user),
    db: Session = Depends(get_db),
):
    uid = user.id
    initial = entitlement(db, uid)[1]
    if initial["plan"] == "Free":
        data.reserves = False
    ai = data.source != "catalogue"
    if ai:
        if not initial["remaining"]:
            raise HTTPException(
                403, "AI allowance exhausted. You can still import a catalogue."
            )
        db.rollback()
    tracks = generate_dj_set(data) if ai else data.tracks
    result = json.dumps(plan(data, tracks), ensure_ascii=False)
    # Keep network calls outside the database transaction and recheck before charging.
    db.query(User).filter_by(id=uid).with_for_update().one()
    sub, usage = entitlement(db, uid)
    if usage["period"] != initial["period"]:
        raise HTTPException(409, "Plan changed. Please retry.")
    if ai and not usage["remaining"]:
        raise HTTPException(403, "Allowance already used. Check your library.")
    item = Set(
        user_id=uid,
        generated_set=result,
        **data.model_dump(include={"event_type", "genre", "duration", "crowd_type"}),
    )
    db.add(item)
    if ai:
        if isinstance(sub, Pass):
            sub.used += 1
        else:
            sub.sets_used += 1
    db.flush()
    response = dict(set_id=item.id, subscription=entitlement(db, uid)[1])
    db.commit()
    return response


@router.put("/{set_id}")
def update(
    set_id: int, edit: Edit, user=Depends(current_user), db: Session = Depends(get_db)
):
    item = db.query(Set).filter_by(id=set_id, user_id=user.id).with_for_update().first()
    if not item:
        raise HTTPException(404, "Set not found")
    try:
        saved = json.loads(item.generated_set)
        if not isinstance(saved, dict) or "version" not in saved:
            raise ValueError
    except (ValueError, TypeError):
        raise HTTPException(422, "Legacy text sets are read-only.") from None
    if saved["version"] != edit.version:
        raise HTTPException(409, "This set changed. Reload before editing.")
    if len(edit.tracks) != len(saved["tracks"]) or len(
        {t.identity() for t in edit.tracks}
    ) != len(edit.tracks):
        raise HTTPException(422, "Keep the original track count and remove duplicates.")
    saved.update(version=edit.version + 1, tracks=[t.model_dump() for t in edit.tracks])
    item.generated_set = json.dumps(saved, ensure_ascii=False)
    db.commit()
    return saved


@router.post("/import/csv")
def parse_csv(data: dict[str, str], user=Depends(current_user)):
    import csv
    import io
    from app.schemas.set_schema import Track

    raw = data.get("csv", "")
    if len(raw) > 4000000:
        raise HTTPException(413, "Use a smaller CSV file.")
    rows = csv.DictReader(io.StringIO(raw.lstrip("\ufeff")), strict=True)
    tracks = []
    try:
        for row in rows:
            if len(tracks) >= 2000:
                raise HTTPException(422, "Select up to 2,000 tracks.")
            values = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}
            tracks.append(
                Track(
                    title=values.get("title", ""),
                    artist=values.get("artist", ""),
                    remix=values.get("remix", ""),
                    bpm=float(values["bpm"]) if values.get("bpm") else None,
                    energy=int(values["energy"]) if values.get("energy") else None,
                    key=values.get("key", ""),
                    path=values.get("path", ""),
                )
            )
    except (ValueError, csv.Error):
        raise HTTPException(
            422,
            f"Check CSV line {rows.line_num}. Title and artist are required. BPM and energy must be numeric.",
        ) from None
    if not tracks:
        raise HTTPException(422, "No rows found. Use the CSV template.")
    return tracks
