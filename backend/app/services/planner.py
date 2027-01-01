import re
from fastapi import HTTPException


def harmonic(a, b):
    if not all(re.fullmatch(r"(1[0-2]|[1-9])[AB]", v) for v in (a, b)):
        return False
    return a[:-1] == b[:-1] or (
        a[-1] == b[-1] and (int(a[:-1]) - int(b[:-1])) % 12 in (1, 11)
    )


def arrange(data, tracks):
    pool = list({t.identity(): t for t in tracks}.values())
    if len(pool) < data.total:
        raise HTTPException(
            422,
            f"Need {data.total} unique tracks including reserves. Found {len(pool)}.",
        )
    ordered = []
    for i in range(data.count):
        position = i / data.count
        target = data.energy * (0.5 + min(position / 1.2, 0.5, (1 - position) * 2))
        last = ordered[-1] if ordered else None

        def score(t):
            energy = abs(t.energy - target) if t.energy is not None else 20
            tempo = min(abs(t.bpm - last.bpm), 20) if last and t.bpm and last.bpm else 5
            return energy + tempo - (6 if last and harmonic(last.key, t.key) else 0)

        choice = min(range(len(pool)), key=lambda j: score(pool[j]))
        ordered.append(pool.pop(choice))
    return ordered + pool[: data.total - data.count]


def plan(data, tracks):
    return dict(
        version=1,
        minutes=data.minutes,
        count=data.count,
        style=data.style,
        rate=data.rate,
        source=data.source,
        energy=data.energy,
        mood=data.mood,
        notes=data.notes,
        tracks=[t.model_dump() for t in arrange(data, tracks)],
    )
