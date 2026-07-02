from app.ai_engine.prompt_builder import build_dj_prompt
from app.ai_engine.ollama_service import get_ollama_response

def generate_dj_set(data):
    prompt = build_dj_prompt(data)
    return get_ollama_response(prompt)


def generate_ai_dj_set(data):

    try:

        prompt = build_dj_prompt(data)

        response = get_ollama_response(prompt)

        return {
            "ai_generated_set": response
        }

    except Exception:

        return {
            "ai_generated_set": {
                "opening": [
                    f"{data.genre} Intro"
                ],
                "warmup": [
                    f"{data.genre} Warmup"
                ],
                "peak_hour": [
                    f"{data.genre} Peak Hour"
                ],
                "closing": [
                    f"{data.genre} Closing"
                ]
            }
        }