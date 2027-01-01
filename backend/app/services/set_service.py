from sqlalchemy.orm import Session

from app.models.set import Set


def get_user_sets(
    db: Session,
    user_id: int
):

    return (
        db.query(Set)
        .filter(
            Set.user_id == user_id
        )
        .order_by(
            Set.id.desc()
        )
        .all()
    )


def get_user_set_by_id(
    db: Session,
    set_id: int,
    user_id: int
):

    return (
        db.query(Set)
        .filter(
            Set.id == set_id,
            Set.user_id == user_id
        )
        .first()
    )


def delete_user_set(
    db: Session,
    set_id: int,
    user_id: int
):

    existing_set = get_user_set_by_id(
        db,
        set_id,
        user_id
    )


    if not existing_set:
        return False


    db.delete(existing_set)

    db.commit()

    return True


def generate_and_save_set(
    db: Session,
    data,
    ai_response,
    user_id: int
):
    duration_value = getattr(data, "duration", None)
    if duration_value is None:
        duration_value = ""
    elif isinstance(duration_value, (int, float)):
        duration_value = str(duration_value)

    new_set = Set(

        user_id=user_id,

        event_type=data.event_type,

        genre=data.genre,

        duration=duration_value,

        crowd_type=data.crowd_type,

        generated_set=ai_response
    )


    db.add(new_set)

    # Router handles final transaction commit
    # together with subscription usage.

    db.flush()

    # Ensure instance has DB-generated identifiers available
    try:
        db.refresh(new_set)
    except Exception:
        # refresh may fail before commit in some DB backends; that's okay
        pass

    return new_set


# Convenience / compatibility wrappers
def get_set_by_id(db: Session, set_id: int, user_id: int):
    """Alias for get_user_set_by_id - kept for compatibility."""
    return get_user_set_by_id(db, set_id, user_id)


def create_set(db: Session, data, user_id: int):
    """Create a new Set record from a request-like object/dict.

    The `data` object may be a pydantic model or a mapping. Missing
    attributes will raise a ValueError.
    """

    # tolerant attribute access: support dicts and objects
    def _get(attr, default=None):
        if data is None:
            return default
        if hasattr(data, attr):
            return getattr(data, attr)
        if isinstance(data, dict):
            return data.get(attr, default)
        return default

    event_type = _get("event_type")
    genre = _get("genre")
    duration = _get("duration")
    crowd_type = _get("crowd_type") or _get("crowdType")
    generated_set = _get("generated_set") or _get("generatedSet") or ""

    if not all([event_type, genre, duration, crowd_type]):
        raise ValueError("Missing required set fields")

    new_set = Set(
        user_id=user_id,
        event_type=event_type,
        genre=genre,
        duration=str(duration),
        crowd_type=crowd_type,
        generated_set=generated_set
    )

    db.add(new_set)
    db.commit()
    db.refresh(new_set)

    return new_set


def update_set(db: Session, set_id: int, user_id: int, data):
    """Update an existing set owned by `user_id` with values from `data`.

    Returns the updated Set or None if not found.
    """
    existing = get_user_set_by_id(db, set_id, user_id)

    if not existing:
        return None

    # apply allowed updates if present
    for attr in ("event_type", "genre", "duration", "crowd_type", "generated_set"):
        if hasattr(data, attr):
            val = getattr(data, attr)
            if val is not None:
                if attr == "duration":
                    setattr(existing, attr, str(val))
                else:
                    setattr(existing, attr, val)
        elif isinstance(data, dict) and attr in data:
            val = data[attr]
            if val is not None:
                if attr == "duration":
                    setattr(existing, attr, str(val))
                else:
                    setattr(existing, attr, val)

    db.commit()
    db.refresh(existing)

    return existing