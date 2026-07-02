import ollama

MAX_PROMPT_LENGTH = 2000
OLLAMA_TIMEOUT = 60

def get_ollama_response(prompt: str) -> str:

    if not prompt or not prompt.strip():
        raise ValueError("Prompt cannot be empty")

    prompt = prompt[:MAX_PROMPT_LENGTH]

    response = ollama.chat(
        model="llama3.2",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        options={
            "num_predict": 1024
        }
    )

    return response["message"]["content"]