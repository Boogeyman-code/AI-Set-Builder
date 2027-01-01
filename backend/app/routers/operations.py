from typing import Annotated, Literal
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr, Field
from app.auth.jwt_handler import admin
from app.models.studio import (
    Reply,
    Activity,
    Member,
    Pass,
    Link,
    Release,
    Acquisition,
    Feedback,
    now,
)
from app.models.user import User, LoginSession
from app.services.accounts import profile, issue, storage, audit
from app.services.subscription_service import grant, lock, entitlement
from app.routers.pool import DB, DJ, info, history

router = APIRouter()
Admin = Annotated[object, Depends(admin)]
Tier = Literal["Starter", "Pro", "Elite", "Ultimate"]


class Ticket(BaseModel):
    kind: Literal["Bug", "Music quality", "Suggestion", "Account", "Copyright"]
    rating: int = Field(ge=1, le=5)
    message: str = Field(min_length=8, max_length=2500)
    budget: int | None = Field(default=None, ge=0, le=100000)


def tickets(db, uid=None):
    q = db.query(Feedback)
    if uid:
        q = q.filter_by(user_id=uid)
    rows = q.order_by(Feedback.id.desc()).all()
    replies = {r.id: [] for r in rows}
    if replies:
        for entry in (
            db.query(Reply).filter(Reply.ticket.in_(replies.keys())).order_by(Reply.id)
        ):
            replies[entry.ticket].append(entry)
    return [
        dict(
            id=r.id,
            user_id=r.user_id,
            message=r.message,
            kind=r.kind,
            status=r.status,
            budget=r.budget,
            rating=r.rating,
            created=r.created,
            replies=replies[r.id],
        )
        for r in rows
    ]


class ResponseText(BaseModel):
    message: str = Field(min_length=1, max_length=1500)


@router.post("/feedback/{fid}/reply")
def reply(fid: int, data: ResponseText, user: DJ, db: DB):
    row = db.query(Feedback).filter_by(id=fid).with_for_update().first()
    staff = profile(db, user.id).admin and row and row.user_id != user.id
    if not row or (not staff and row.user_id != user.id):
        raise HTTPException(404, "Unknown report")
    if not data.message.strip():
        raise HTTPException(422, "Write a message.")
    db.add(Reply(ticket=fid, staff=bool(staff), message=data.message.strip()))
    row.status = "In review" if staff else "New"
    db.commit()
    return {"message": "Reply saved"}


@router.get("/feedback")
def mine(user: DJ, db: DB):
    return tickets(db, user.id)


@router.post("/feedback")
def submit(data: Ticket, user: DJ, db: DB):
    db.add(Feedback(user_id=user.id, **data.model_dump()))
    db.commit()
    return {"message": "Feedback recorded"}


@router.put("/admin/feedback/{fid}")
def resolve(
    fid: int, state: Literal["New", "In review", "Resolved"], user: Admin, db: DB
):
    row = db.get(Feedback, fid)
    if not row:
        raise HTTPException(404, "Unknown report")
    row.status = state
    audit(db, user.id, f"Feedback {fid} · {state}")
    db.commit()
    return {"status": state}


class Invite(BaseModel):
    email: EmailStr
    tier: Tier
    days: int = Field(ge=1, le=30)


@router.post("/admin/invite")
def invite(data: Invite, user: Admin, db: DB):
    audit(db, user.id, "Invited " + data.email)
    issue(db, data.email, "invite", data.tier, data.days)
    return {"message": "Invitation issued"}


class Access(BaseModel):
    action: Literal["Suspend", "Restore", "Revoke", "Beta", "Monthly", "Annual"]
    tier: Tier = "Pro"


@router.put("/admin/member/{uid}")
def change(uid: int, data: Access, user: Admin, db: DB):
    target = db.get(User, uid)
    if not target:
        raise HTTPException(404, "Unknown user")
    lock(db, uid)
    member = profile(db, uid)
    if data.action in ("Suspend", "Restore"):
        if member.admin:
            raise HTTPException(409, "Use the local operator command for admins.")
        member.blocked = data.action == "Suspend"
        db.query(LoginSession).filter_by(user_id=uid).delete()
    elif data.action == "Revoke":
        db.query(Pass).filter(Pass.user_id == uid, Pass.end > now()).update(
            {"revoked": True}
        )
        db.query(Link).filter_by(email=target.email, purpose="invite").update(
            {"used": True}
        )
    else:
        if not member.verified or member.blocked:
            raise HTTPException(409, "Account must be active and verified.")
        grant(
            db,
            uid,
            data.tier,
            str(user.id),
            beta=data.action == "Beta",
            months=12 if data.action == "Annual" else 1,
        )
    audit(db, user.id, f"{data.action} · {uid} · {data.tier}")
    db.commit()
    return {"message": "Account updated"}


@router.get("/admin/proof/{rid}")
def proof(rid: int, user: Admin, db: DB):
    record = db.get(Release, rid)
    if not record or not (storage() / record.evidence).is_file():
        raise HTTPException(404, "Missing documentation")
    return FileResponse(
        storage() / record.evidence,
        filename=f"rights-{rid}.pdf",
        media_type="application/octet-stream",
    )


class Decision(BaseModel):
    status: Literal["Approved", "Rejected", "Removed"]
    note: str = Field(min_length=4, max_length=500)


@router.put("/admin/review/{rid}")
def review(rid: int, data: Decision, user: Admin, db: DB):
    r = db.query(Release).filter_by(id=rid).with_for_update().first()
    if not r or r.status == "Withdrawn":
        raise HTTPException(409, "Release unavailable.")
    r.status = data.status
    r.note = data.note
    audit(db, user.id, f"{r.status} release {rid} · {r.note}")
    db.commit()
    return {"status": r.status}


@router.post("/admin/invite/cancel")
def cancel_invite(data: Invite, user: Admin, db: DB):
    count = (
        db.query(Link)
        .filter_by(email=data.email, purpose="invite", used=False)
        .update({"used": True})
    )
    if not count:
        raise HTTPException(
            409, "Invitation already closed. Check active passes in Members."
        )
    audit(db, user.id, f"Cancelled invitation for {data.email}")
    db.commit()
    return {"message": "Invitation cancelled"}


@router.get("/admin")
def overview(user: Admin, db: DB):
    members = []
    for u, m in (
        db.query(User, Member)
        .outerjoin(Member, Member.user_id == User.id)
        .order_by(User.id.desc())
    ):
        members.append(
            dict(
                id=u.id,
                email=u.email,
                name=u.name,
                verified=bool(m and m.verified),
                blocked=bool(m and m.blocked),
                producer=bool(m and m.producer),
                last_login=m.last_login if m else None,
                usage=entitlement(db, u.id)[1],
            )
        )
    return dict(
        members=members,
        feedback=tickets(db),
        invites=[
            dict(
                email=i.email,
                used=i.used or i.expires <= now(),
                days=i.days,
                tier=i.tier,
                expires=i.expires,
            )
            for i in db.query(Link)
            .filter_by(purpose="invite")
            .order_by(Link.created.desc())
            .limit(100)
        ],
        releases=[info(r, True) for r in db.query(Release).order_by(Release.id.desc())],
        ledger=[
            dict(**history(a), dj=a.user_id, producer=a.producer)
            for a in db.query(Acquisition).order_by(Acquisition.id.desc())
        ],
        activity=db.query(Activity).order_by(Activity.id.desc()).limit(100).all(),
    )
