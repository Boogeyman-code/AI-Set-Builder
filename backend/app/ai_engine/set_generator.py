import os
import httpx
from fastapi import HTTPException
from app.ai_engine.prompt_builder import build_dj_prompt


def generate_dj_set(data):
    prompt = (
        build_dj_prompt(data)
        + f"\nMood {data.mood}, energy {data.energy}%. DJ notes: {data.notes}"
    )
    try:
        response = httpx.post(
            os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
            + "/api/generate",
            json=dict(
                model=os.getenv("OLLAMA_MODEL", "llama3.2"),
                prompt=prompt,
                stream=False,
                options={"num_predict": 2048},
            ),
            timeout=httpx.Timeout(90, connect=5),
            trust_env=False,
        )
        response.raise_for_status()
        result = response.json()
        if (
            not isinstance(result, dict)
            or result.get("done") is not True
            or result.get("done_reason") == "length"
        ):
            raise ValueError
        value = result.get("response")
        if not isinstance(value, str) or not value.strip() or len(value) > 50000:
            raise ValueError
        return value.strip()
    except (ValueError, httpx.HTTPError):
        raise HTTPException(
            503, "Generation unavailable. Your allowance was not used."
        ) from None
