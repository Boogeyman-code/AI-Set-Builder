# AI DJ Set Builder

React, Material UI and FastAPI with PostgreSQL and Ollama. Creates a text plan and track suggestions, not audio. Verify track names and BPM before performing.

## Run from VS Code on Windows

Open the extracted folder containing this README. Use Python 3.12, Node 24, PostgreSQL 16 and Ollama. Create a local database named dj and a database owner for it in pgAdmin. Run these commands in PowerShell from the repository root.

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
code .env
```

Use the generated value for JWT_SECRET. Set DATABASE_URL to the local database connection string, URL-encoding special characters in the password. Keep .env private. Start Ollama and download the configured model. With the default model run the following in the same terminal.

```powershell
ollama pull llama3.2
.\.venv\Scripts\python.exe -m app.database.init
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Open a second terminal from the project root.

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173/register and create an account. Sign in, select Create set, choose four event fields, and generate. A completed result opens a saved set with copy and TXT download actions. A free account receives one successful lifetime generation. Deletion is permanent and does not refund the allowance. If generation is unavailable, check Ollama is running, verify the model with `ollama list`, and check the server can complete inference within 90 seconds. Check the library before retrying after a network interruption.

## Verification

From frontend, run `npm run lint` and `npm run build`. The project uses JavaScript and has no TypeScript type-check task. From the project root run the isolated SQLite tests with the backend environment.

```powershell
.\backend\.venv\Scripts\python.exe -m pip install pytest
$env:PYTHONPATH="backend"
.\backend\.venv\Scripts\python.exe -m pytest -q
```

See [release review](docs/Review.md) and [deployment checklist](docs/Deployment_guide.md) before deployment.
