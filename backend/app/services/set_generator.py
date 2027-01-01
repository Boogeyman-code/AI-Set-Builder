from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.models.track import Track
from app.schemas.set_generator import GenerateSetRequest


def get_energy_range(
    energy_level: str
) -> tuple[int, int]:
    """
    Convert requested energy preference
    into minimum and maximum energy values.
    """

    energy_map = {
        "low": (1, 5),
        "medium": (3, 8),
        "high": (5, 10)
    }

    normalized_energy = (
        energy_level or "medium"
    ).strip().lower()

    return energy_map.get(
        normalized_energy,
        (3, 8)
    )


def get_candidate_tracks(
    db: Session,
    user_id: int,
    data: GenerateSetRequest
) -> List[Track]:
    """
    Fetch tracks owned by the current user
    matching genre and requested energy range.
    """

    min_energy, max_energy = get_energy_range(
        data.energy_level
    )

    tracks = (
        db.query(Track)
        .filter(
            Track.user_id == user_id,
            Track.genre.ilike(data.genre),
            Track.energy_level >= min_energy,
            Track.energy_level <= max_energy
        )
        .order_by(
            Track.energy_level.asc(),
            Track.bpm.asc()
        )
        .all()
    )

    return tracks


def select_tracks_for_duration(
    tracks: List[Track],
    duration_minutes: int
) -> List[Track]:
    """
    Select tracks until requested duration
    is reached or available tracks are exhausted.
    """

    target_seconds = (
        duration_minutes * 60
    )

    selected_tracks = []
    total_seconds = 0

    for track in tracks:

        if total_seconds >= target_seconds:
            break

        selected_tracks.append(track)

        total_seconds += (
            track.duration_seconds or 0
        )

    return selected_tracks


def split_tracks_into_sections(
    tracks: List[Track]
) -> Dict[str, List[Track]]:
    """
    Split selected tracks into a DJ energy journey:

    Opening
        ↓
    Warm-up
        ↓
    Build-up
        ↓
    Peak
        ↓
    Closing

    Peak receives the strongest remaining tracks.
    Closing receives the remaining tracks in
    descending energy order to create a cooldown.
    """

    if not tracks:
        return {
            "opening": [],
            "warmup": [],
            "buildup": [],
            "peak": [],
            "closing": []
        }

    total_tracks = len(tracks)

    # Very small libraries need special handling
    if total_tracks == 1:
        return {
            "opening": tracks,
            "warmup": [],
            "buildup": [],
            "peak": [],
            "closing": []
        }

    # Sort from lower energy/BPM
    # toward higher energy/BPM
    sorted_tracks = sorted(
        tracks,
        key=lambda track: (
            track.energy_level,
            track.bpm
        )
    )

    # Section targets
    opening_count = max(
        1,
        round(total_tracks * 0.15)
    )

    warmup_count = max(
        1,
        round(total_tracks * 0.20)
    )

    buildup_count = max(
        1,
        round(total_tracks * 0.25)
    )

    peak_count = max(
        1,
        round(total_tracks * 0.25)
    )

    # Prevent section counts from consuming
    # more tracks than actually available
    opening_end = min(
        opening_count,
        total_tracks
    )

    warmup_end = min(
        opening_end + warmup_count,
        total_tracks
    )

    buildup_end = min(
        warmup_end + buildup_count,
        total_tracks
    )

    opening = sorted_tracks[
        :opening_end
    ]

    warmup = sorted_tracks[
        opening_end:warmup_end
    ]

    buildup = sorted_tracks[
        warmup_end:buildup_end
    ]

    remaining = sorted_tracks[
        buildup_end:
    ]

    # Highest-energy remaining tracks
    # become the peak section
    peak = sorted(
        remaining,
        key=lambda track: (
            track.energy_level,
            track.bpm
        ),
        reverse=True
    )[:peak_count]

    peak_ids = {
        track.id
        for track in peak
    }

    # Tracks not used in peak become closing
    closing = [
        track
        for track in remaining
        if track.id not in peak_ids
    ]

    # Start closing stronger,
    # then gradually move downward
    closing = sorted(
        closing,
        key=lambda track: (
            track.energy_level,
            track.bpm
        ),
        reverse=True
    )

    return {
        "opening": opening,
        "warmup": warmup,
        "buildup": buildup,
        "peak": peak,
        "closing": closing
    }


def calculate_duration_minutes(
    tracks: List[Track]
) -> float:
    """
    Calculate total selected track duration
    in minutes.
    """

    total_seconds = sum(
        track.duration_seconds or 0
        for track in tracks
    )

    return round(
        total_seconds / 60,
        2
    )


def serialize_track(
    track: Track
) -> Dict[str, Any]:
    """
    Convert SQLAlchemy Track object
    into API-safe dictionary format.
    """

    return {
        "id": track.id,
        "title": track.title,
        "artist": track.artist,
        "genre": track.genre,
        "bpm": track.bpm,
        "musical_key": track.musical_key,
        "energy_level": track.energy_level,
        "duration_seconds": track.duration_seconds,
        "version_type": track.version_type
    }


def generate_dj_set(
    db: Session,
    user_id: int,
    data: GenerateSetRequest
) -> Dict[str, Any]:
    """
    Main DJ set generation pipeline.

    1. Fetch candidate tracks
    2. Match genre and energy
    3. Select tracks for requested duration
    4. Split into DJ journey sections
    5. Return serialized response
    """

    candidate_tracks = get_candidate_tracks(
        db=db,
        user_id=user_id,
        data=data
    )

    selected_tracks = select_tracks_for_duration(
        tracks=candidate_tracks,
        duration_minutes=data.duration_minutes
    )

    sections = split_tracks_into_sections(
        selected_tracks
    )

    return {
        "event_type": data.event_type,

        "genre": data.genre,

        "requested_duration_minutes":
            data.duration_minutes,

        "estimated_duration_minutes":
            calculate_duration_minutes(
                selected_tracks
            ),

        "opening": [
            serialize_track(track)
            for track in sections["opening"]
        ],

        "warmup": [
            serialize_track(track)
            for track in sections["warmup"]
        ],

        "buildup": [
            serialize_track(track)
            for track in sections["buildup"]
        ],

        "peak": [
            serialize_track(track)
            for track in sections["peak"]
        ],

        "closing": [
            serialize_track(track)
            for track in sections["closing"]
        ]
    }