import json


def build_dj_prompt(data, needed, previous):
    prefs = data.model_dump(exclude={"tracks", "source", "reserves"})
    return f"""You are a DJ selecting tracks. Return ONLY a JSON object containing an array named tracks.
Suggest {needed} distinct commercially released tracks fitting these preferences: {json.dumps(prefs)}.
Include a mix of opening, warm-up, peak and closing energy. Only return track metadata.
Each object has title and artist strings, remix string (empty for original), bpm number or null, key as Camelot notation or empty string, energy integer 0 to 100.
Never invent tracks or fill unknown BPM or key. Do not repeat these titles: {json.dumps(previous)}."""
