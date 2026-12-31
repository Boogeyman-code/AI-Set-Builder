# AI DJ Set Builder

React, Material UI and FastAPI with PostgreSQL and Ollama. Creates editable performance plans from imported metadata or AI recommendations. Verify track names and BPM before performing.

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

Open http://localhost:5173/register and create an account. Sign in, select Create set, choose a source, event fields and mixing style, then generate. A completed result opens a saved set with copy and TXT download actions. A free account receives one successful lifetime generation. Deletion is permanent and does not refund the allowance. If generation is unavailable, check Ollama is running, verify the model with `ollama list`, and check the server can complete inference within 120 seconds per batch. Check the library before retrying after a network interruption.

## Verification

From frontend, run `npm run lint` and `npm run build`. The project uses JavaScript and has no TypeScript type-check task. From the project root run the isolated SQLite tests with the backend environment.

```powershell
.\backend\.venv\Scripts\python.exe -m pip install pytest
$env:PYTHONPATH="backend"
.\backend\.venv\Scripts\python.exe -m pytest -q
```

See [release review](docs/Review.md) and [deployment checklist](docs/Deployment_guide.md) before deployment.

## Build a performance without an AI key

1. Select Create set → My catalogue. Choose a UTF-8 CSV or Rekordbox XML collection with up to 2,000 tracks and 4 MB. Pick tracks for your event in advance. The importer reads the collection, not individual XML playlists. The server processes metadata including paths. Local preview audio stays in the browser.
2. CSV headers are title,artist,remix,bpm,key,energy,path. Only title and artist are required. Use BPM from 30 to 300, energy from 0 to 100 and uppercase Camelot keys such as 8A. Use absolute paths or file URIs for DJ exports. See the downloadable CSV template in Create set.
3. Choose 30 minutes or one to six hours. Standard, Club, Festival, Quick and Rapid use 25, 30, 35, 40 and 50 tracks per hour. Custom accepts whole numbers from 25 to 60. The main count rounds up. Optional reserves add 20% rounded up. A one-hour Club plan needs 36 distinct rows with reserves on. Imported sets do not use the AI allowance.
4. Drag tracks or use arrows. Swap backups, replace titles, add paths and edit tags. Each edit saves immediately. Print and choose Save as PDF. CSV and TXT include backups. M3U8 includes the main set. Rekordbox XML separates main and reserve playlists. Test in a copy of your DJ library before using on stage. Exports reference files and do not contain music.
5. Timeline windows are estimates of time contributed to the set, not actual audio cue points. Reserve roles are suggested slots. Review the selection, especially for crates without energy ratings. Old text-only sets remain readable.

## Optional models

Ollama is the default. To enable a hosted model, set both its API key and model name in backend/.env and restart FastAPI. Use GEMINI_API_KEY and GEMINI_MODEL, OPENAI_API_KEY and OPENAI_MODEL, or CLAUDE_API_KEY and CLAUDE_MODEL. Use models compatible with the corresponding generateContent, chat completions or messages endpoint. Provider fees may apply. Configured models are available to signed-in users with allowance. Keep keys on the backend. Requests send event preferences and notes to the selected provider. Long sets require several calls and can exceed the nine-minute generation budget. Incomplete results do not count against the in-app allowance. Provider usage may still be billed.

Run node tests/timing.mjs from the root for all duration and track-rate combinations.
