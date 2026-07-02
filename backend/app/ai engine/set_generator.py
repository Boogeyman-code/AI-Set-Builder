from app.ai_engine.prompt_builder import(
    build_dj_prompt
)

from app.ai_engine.ollama_service import(
    get_gemini_response
)

def generate_ai_dj_set(data):

    prompt = build_dj_prompt(data)
    response = get_gemini_response(prompt)

    return {
        "ai_generated_set": response
    }