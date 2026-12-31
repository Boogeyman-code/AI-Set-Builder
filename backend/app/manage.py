"""Local, operator-only admin assignment for an already verified account."""

import argparse
from app.database.db import SessionLocal
from app.models.user import User
from app.services.accounts import profile, audit

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("email")
    parser.add_argument("--remove", action="store_true")
    args = parser.parse_args()
    with SessionLocal() as db:
        user = db.query(User).filter_by(email=args.email).one_or_none()
        if not user or not profile(db, user.id).verified:
            raise SystemExit("Register and verify the account first.")
        profile(db, user.id).admin = not args.remove
        audit(db, user.id, "Operator changed admin status to " + str(not args.remove))
        db.commit()
        print("Admin status updated.")
