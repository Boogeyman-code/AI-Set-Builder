from os import getenv
from dotenv import load_dotenv

load_dotenv()
SECRET = getenv("JWT_SECRET", "")
if len(SECRET) < 32:
    raise RuntimeError("Generate a JWT_SECRET with at least 32 random characters")
ORIGIN = getenv("WEB_ORIGIN", "http://localhost:5173")
if (
    not ORIGIN.startswith(("https://", "http://localhost:", "http://127.0.0.1:"))
    or "*" in ORIGIN
):
    raise RuntimeError("Set WEB_ORIGIN to the exact frontend origin")
