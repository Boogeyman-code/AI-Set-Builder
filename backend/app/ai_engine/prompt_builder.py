import re

MAX_INPUT_LENGTH = 100


def sanitize(value: str) -> str:
    value = str(value)[:MAX_INPUT_LENGTH]
    return re.sub(r"[^\w\s\-]", "", value)


def build_dj_prompt(data):

    event_type = sanitize(data.event_type)
    genre = sanitize(data.genre)
    duration = sanitize(data.duration)
    crowd_type = sanitize(data.crowd_type)

    return f"""
You are an experienced International DJ, Music Director and Event Performance Planner.

Your task is to create a professional DJ performance plan.

==================================================

EVENT DETAILS

Event Type : {event_type}
Genre      : {genre}
Duration   : {duration}
Crowd Type : {crowd_type}

==================================================

Generate a complete DJ performance in the following format.

🎵 OPENING
- Recommend 5 REAL songs suitable for the opening.
- Mention approximate BPM for each song.
- Explain why they fit the opening.

----------------------------------------

🔥 WARM-UP
- Recommend 5 REAL songs.
- Gradually increase the energy.
- Mention BPM progression.
- Give one transition tip.

----------------------------------------

🚀 PEAK HOUR
- Recommend 8 REAL songs.
- Highest energy tracks.
- Mention approximate BPM.
- Give one professional DJ mixing suggestion.

----------------------------------------

🌙 CLOSING
- Recommend 4 REAL songs.
- Bring the crowd down smoothly.
- Suggest a memorable ending.

----------------------------------------

Finally include a section called:

🎧 PERFORMANCE TIPS

Include:

• Best opening technique

• Crowd engagement ideas

• Mixing suggestions

• Energy curve advice

• Recommended transition style

==================================================

IMPORTANT RULES

1. Recommend REAL commercially released songs.

2. Avoid placeholder names like Track 1 or Song A.

3. Format the response using headings and bullet points.

4. Return plain text only.

5. Make the response easy to read.

6. Assume this DJ is performing professionally.

"""
