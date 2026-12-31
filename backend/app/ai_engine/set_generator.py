import json
import os
import time
import httpx
from fastapi import HTTPException
from app.schemas.set_schema import Track
from app.ai_engine.prompt_builder import build_dj_prompt


def providers():
    return ["ollama"] + [
        s
        for s in ("gemini", "openai", "claude")
        if os.getenv(s.upper() + "_API_KEY") and os.getenv(s.upper() + "_MODEL")
    ]


def batch(source, prompt, timeout):
    model = os.getenv(source.upper() + "_MODEL", "llama3.2")
    key = os.getenv(source.upper() + "_API_KEY", "")
    messages = [dict(role="user", content=prompt)]
    headers = {}
    if source == "ollama":
        url = (
            os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
            + "/api/generate"
        )
        payload = dict(
            model=model,
            prompt=prompt,
            stream=False,
            format="json",
            options={"num_predict": 4096},
        )
    elif source == "gemini":
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        headers = {"x-goog-api-key": key}
        payload = dict(
            contents=[dict(parts=[dict(text=prompt)])],
            generationConfig=dict(responseMimeType="application/json"),
        )
    elif source == "openai":
        url = "https://api.openai.com/v1/chat/completions"
        headers = {"Authorization": "Bearer " + key}
        payload = dict(
            model=model, messages=messages, response_format=dict(type="json_object")
        )
    else:
        url = "https://api.anthropic.com/v1/messages"
        headers = {"x-api-key": key, "anthropic-version": "2023-06-01"}
        payload = dict(model=model, messages=messages, max_tokens=4096)
    response = httpx.post(
        url,
        headers=headers,
        json=payload,
        timeout=httpx.Timeout(timeout, connect=5),
        trust_env=False,
    )
    response.raise_for_status()
    body = response.json()
    if source == "ollama":
        if not body["done"] or body.get("done_reason") == "length":
            raise ValueError
        raw = body["response"]
    elif source == "openai":
        raw = body["choices"][0]["message"]["content"]
    elif source == "gemini":
        raw = body["candidates"][0]["content"]["parts"][0]["text"]
    else:
        raw = body["content"][0]["text"]
    rows = json.loads(raw.strip().removeprefix("```json").removesuffix("```"))["tracks"]
    if not isinstance(rows, list):
        raise ValueError
    return rows[:50]


def generate_dj_set(data):
    if data.source not in providers():
        raise HTTPException(422, "Provider is not configured.")
    found = {}
    deadline = time.monotonic() + 540
    for _ in range((data.total + 24) // 25 + 3):
        remaining = deadline - time.monotonic()
        if remaining < 1:
            break
        needed = min(25, data.total - len(found))
        prompt = build_dj_prompt(
            data, needed, [t.title for t in list(found.values())[-80:]]
        )
        try:
            rows = batch(data.source, prompt, min(remaining, 120))
        except httpx.HTTPError:
            raise HTTPException(
                503,
                "Model unavailable. Check provider settings or import your catalogue. No generation used.",
            ) from None
        except (ValueError, KeyError, IndexError, TypeError, AttributeError):
            continue
        for row in rows:
            try:
                track = Track.model_validate(row)
            except ValueError:
                continue
            track.path = ""
            found.setdefault(track.identity(), track)
            if len(found) == data.total:
                return list(found.values())
    raise HTTPException(
        503,
        f"Only {len(found)} of {data.total} distinct suggestions returned. Try a broader genre or import a catalogue. No generation used.",
    )
