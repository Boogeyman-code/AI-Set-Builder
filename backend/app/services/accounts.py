import os, secrets, hashlib, smtplib, ssl
from pathlib import Path
from email.message import EmailMessage
from datetime import timedelta
from fastapi import HTTPException
from app.core.config import ORIGIN
from app.models.studio import Member, Link, now, Activity
from app.models.user import User


def storage():
    root = Path(os.getenv("PRIVATE_DIR", ".private")).resolve()
    root.mkdir(mode=0o700, parents=True, exist_ok=True)
    return root


def profile(db, uid):
    m = db.get(Member, uid)
    if not m:
        m = Member(user_id=uid)
        db.add(m)
        db.flush()
    return m


def audit(db, uid, action):
    db.add(Activity(user_id=uid, action=action))


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def code_hash(link, code):
    import hmac
    from app.core.config import SECRET

    return hmac.digest(SECRET.encode(), (link + code).encode(), "sha256").hex()


def issue(db, email, purpose, tier=None, days=None):
    t = now()
    links = db.query(Link).filter_by(email=email, purpose=purpose, used=False)
    if links.filter(Link.created > t - timedelta(seconds=60)).first():
        if purpose == "invite":
            raise HTTPException(429, "Please wait a minute.")
        return
    links.update({"used": True})
    token = secrets.token_urlsafe(32)
    validity = {"reset": 30, "verify": 1440, "invite": 10080}[purpose]
    db.add(
        Link(
            digest=digest(token),
            email=email,
            purpose=purpose,
            tier=tier,
            days=days,
            expires=t + timedelta(minutes=validity),
        )
    )
    subject = {
        "verify": "Verify your email",
        "reset": "Reset your password",
        "invite": "Activate your DJ beta pass",
    }[purpose]
    extra = ""
    if purpose == "verify":
        from app.models.studio import VerificationCode

        db.flush()
        code = f"{secrets.randbelow(100000000):08d}"
        db.add(
            VerificationCode(
                link=digest(token), code_hash=code_hash(digest(token), code)
            )
        )
        extra = f"Verification code {code} (valid for 10 minutes)."
    msg = EmailMessage()
    msg["To"] = email
    msg["From"] = os.getenv("MAIL_FROM", "studio@localhost")
    msg["Subject"] = subject
    msg.set_content(
        f"{subject} within {validity} minutes.\n\n{ORIGIN}/access#{purpose}/{token}\n\n{extra}\n\nIf you did not request this, ignore this email."
    )
    host = os.getenv("SMTP_HOST")
    try:
        if host:
            with smtplib.SMTP(
                host, int(os.getenv("SMTP_PORT", "587")), timeout=10
            ) as smtp:
                smtp.starttls(context=ssl.create_default_context())
                if os.getenv("SMTP_USER"):
                    smtp.login(os.environ["SMTP_USER"], os.getenv("SMTP_PASSWORD", ""))
                smtp.send_message(msg)
        elif ORIGIN.startswith(("http://localhost:", "http://127.0.0.1:")):
            (storage() / (digest(token) + ".eml")).write_bytes(msg.as_bytes())
        else:
            raise OSError
    except (OSError, smtplib.SMTPException, ValueError):
        raise HTTPException(
            503, "Email delivery unavailable. Please contact support."
        ) from None
    db.commit()


def consume(db, purpose, token):
    record = (
        db.query(Link)
        .filter_by(digest=digest(token), purpose=purpose, used=False)
        .filter(Link.expires > now())
        .with_for_update()
        .first()
    )
    if not record:
        raise HTTPException(400, "Link expired or already used.")
    user = db.query(User).filter_by(email=record.email).first()
    if not user:
        raise HTTPException(
            409, "Register the invited email first, then reopen this link."
        )
    record.used = True
    return user, record
