# AI DJ Set Builder

React, Material UI and FastAPI with PostgreSQL and Ollama. Creates editable performance plans from imported metadata or AI recommendations. Verify track names and BPM before performing.

## Run from VS Code on Windows

Open the extracted folder containing this README. Use Python 3.12, Node 24, PostgreSQL 16 and FFmpeg on PATH. Ollama is optional for local AI. Create a local database named dj and a database owner for it in pgAdmin. Run these commands in PowerShell from the repository root.

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
code .env
```

Use the generated value for JWT_SECRET. Set DATABASE_URL to the local database connection string, URL-encoding special characters in the password. Keep .env private. Back up existing databases before initialization. Skip the ollama command if using catalogue imports or a hosted model. With the default model run the following in the same terminal.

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

Open http://localhost:5173/register and create an account. Open the verification email, follow its link and press Confirm. With local defaults, open the latest .eml in backend/.private using a mail reader. Existing users can request a verification email from sign-in. Sign in, select Create set, choose a source, event fields and mixing style, then generate. A completed result opens a saved set with copy and TXT download actions. A free account receives one successful lifetime generation. Deletion is permanent and does not refund the allowance. If generation is unavailable, check Ollama is running, verify the model with `ollama list`, and check the server can complete inference within 120 seconds per batch. Check the library before retrying after a network interruption.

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
3. Choose 30 minutes or one to six hours. Standard, Club, Festival, Quick and Rapid use 25, 30, 35, 40 and 50 tracks per hour. Custom accepts whole numbers from 25 to 60. The main count rounds up. On Starter and above, optional reserves add 20% rounded up. A one-hour Club plan needs 36 distinct rows with reserves on. Imported sets do not use the AI allowance.
4. Drag tracks or use arrows. Swap backups, replace titles, add paths and edit tags. Each edit saves immediately. With an active pass, print and choose Save as PDF. CSV and TXT include backups. M3U8 includes the main set. Rekordbox XML separates main and reserve playlists. Test in a copy of your DJ library before using on stage. Exports reference files and do not contain music.
5. Timeline windows are estimates of time contributed to the set, not actual audio cue points. Reserve roles are suggested slots. Review the selection, especially for crates without energy ratings. Old text-only sets remain readable.

## Optional models

Ollama is the default. To enable a hosted model, set both its API key and model name in backend/.env and restart FastAPI. Use GEMINI_API_KEY and GEMINI_MODEL, OPENAI_API_KEY and OPENAI_MODEL, or CLAUDE_API_KEY and CLAUDE_MODEL. Use models compatible with the corresponding generateContent, chat completions or messages endpoint. Provider fees may apply. Configured models are available to signed-in users with allowance. Keep keys on the backend. Requests send event preferences and notes to the selected provider. Long sets require several calls and can exceed the nine-minute generation budget. Incomplete results do not count against the in-app allowance. Provider usage may still be billed.

Run node tests/timing.mjs from the root for all duration and track-rate combinations.

## Test the complete workflow locally

1. Use separate accounts for the operator, producer and DJ. Verify each email. With SMTP disabled the local mail files contain private links. Keep them private and delete them after use. To read the latest message without a mail app run this in a second PowerShell terminal from backend.

```powershell
.\.venv\Scripts\python.exe -c "from pathlib import Path; from email import policy; from email.parser import BytesParser; print(BytesParser(policy=policy.default).parsebytes(max(Path('.private').glob('*.eml'),key=lambda p:p.stat().st_mtime).read_bytes()).get_content())"
```

2. Grant admin access only to your verified operator email. Replace the example below and reload the browser. Append --remove to revoke admin access.

```powershell
.\.venv\Scripts\python.exe -m app.manage operator@example.com
```

3. In Producer studio activate the free profile. Submit an authorized MP3 or WAV up to 100 MiB with PDF evidence up to 4 MiB. Enable unpaid beta downloads only with permission. Review the evidence and preview as admin, then approve or reject with a note. Rights checks require a human reviewer.
4. In Admin → Beta invite the DJ for 1–30 days. Register the invited email first, then confirm the invitation. Use Beta for tests. Monthly and annual passes can generate actual producer obligations with no money collected.
5. In Music pool preview, favourite and select approved tracks. Try an opted-in download, repeat it and check the producer ledger. Test ZIP with two releases on Pro or above. Submit feedback and review its status in Admin.
6. To test an hour without purchasing or downloading anything, import 25 distinct CSV tracks with Standard selected and reserves off. Confirm the running order, edit a track and reopen the saved plan.

No payment collection or payout is enabled. Pricing, credits and earnings rules are provisional. See docs/Review.md before granting access.

## V1.1 beta upgrade

Back up your existing database and private media first. From backend run the following before starting the updated API. The initializer adds dj_preferences, verification_codes and support_replies. Preserve your existing .env and private storage.

```powershell
.\.venv\Scripts\python.exe -m app.database.init
```

- Registration supports either a verification link or an eight-digit code. The code lasts ten minutes and allows five attempts. On localhost with SMTP unset both arrive in the same private .eml file.
- Create set lets you save event and mixing defaults. Tracks, special instructions and provider selection stay out of defaults.
- On a saved set choose Check repeats and music pool. This compares normalized title, artist and remix with your other sets and approved listings. BPM and key differences need human review. A catalogue match does not confirm the audio, rights or current download entitlement.
- AI replace uses the original configured provider. A successful replacement costs one AI generation and overwrites that slot including the local file path. It sends event, genre, track tags and up to 100 existing titles to the provider. Editing manually and checking metadata use no generations.
- Dashboard shows recent release, earnings and support activity when loaded. Help & feedback includes support conversations. The ledger ranks non-trial acquisitions. Catalogue value is separate from revenue.
- Settings exports JSON. Closing an eligible account is permanent. Release owners and administrators must request manual review. Account closure keeps acquisition, audit, subscription and historical backup records. Review retention with your operator.

### Local operations

GET /ready on the API checks database access, selected tables, writable storage and FFmpeg. It does not contact external services. To take a snapshot, pause writes, install matching PostgreSQL client tools on PATH, then run from backend with a private destination outside the repository.

```powershell
.\.venv\Scripts\python.exe -m app.backup "$HOME\DJ-private-backups"
```

The timestamped folder contains database.dump and media. Ignore unfinished .partial folders. Protect the snapshots as sensitive data and keep configuration separately. Restore only to an empty test database with pg_restore --exit-on-error -d dj_restore database.dump from the snapshot directory. Point a separate copy of the API at that database and a copy of media as PRIVATE_DIR. Check sets, previews and exports before switching environments. No scheduler or external monitoring is connected.
