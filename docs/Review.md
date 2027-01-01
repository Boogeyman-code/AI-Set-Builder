# Release review

Baseline main 2df21754fe0e2ccf8e6e0fa642f52f38897e5f8e. Inventory reconstructed from the two GitHub commits and revision-pinned file reads. Baseline Vite build succeeded with one 601 kB JS chunk. ESLint reported five errors across CreateSet, Dashboard, MyLibrary, Profile and subscription.

## Completed

- Connected the four event fields, mood, energy and notes to Ollama. Removed synthetic fallback output. Reject incomplete or empty responses and commit generation and usage together.
- Replaced stub settings, made profile and library data account-specific, added password change, sign-out, set detail URLs, empty states, copy and TXT export. Replaced fixed-width sidebar with wrapping navigation. Consolidated the old page components, duplicate services and unused template assets.
- Added email verification, recovery, producer enrolment, submission review, downloads, invitation management, feedback and admin actions.
- Free includes one lifetime AI generation. Starter, Pro, Elite and Ultimate allow 10, 25, 50 and 100 per cycle and include 10, 25, 40 and 65 credits. Pricing lives in backend/app/services/payment_service.py. Annual passes use 12 calendar periods with up to one unused monthly allocation carried forward.
- The trial ledger has zero payout. A new non-trial acquisition records 80% of the listed ₹0–499 price for the release owner. Each block of ₹50 or part thereof costs one credit. Recording happens after package preparation and before streaming. Retries of owned tracks are free while available. A beta acquisition is scoped to its pass. ZIP selections are limited to 65 tracks and 512 MiB. No money moves.

## API and compatibility

Mount the backend under /api via the proxy. POST /auth/register, /auth/request, /auth/confirm and /auth/login and GET /payments/plans and / are public. Send the returned access_token as a Bearer token on all other routes. The client uses tab session storage. Previous tokens are invalid after the upgrade. Existing bcrypt hashes are retained. Existing users with passwords over 72 UTF-8 bytes require support before migration.

- GET /users/me, PUT /users/password with current and replacement, POST /users/logout.
- GET /dashboard/ returns name, total_sets, usage, available and recent_sets.
- GET /sets/ lists the signed-in library. GET /sets/my-sets/{user_id} remains as an owner-only compatibility route. GET and DELETE /sets/{set_id} open and remove a saved result.
- POST /sets/generate-and-save accepts event_type, genre, duration, crowd_type and optional mood, energy and notes. Legacy /sets/save, /sets/generate and /sets/generate-ai were retired. Migrate external clients before rollout.

## Verification boundaries

Chromium at 390 and 1440 px completed registration, login, generation, detail and navigation using a temporary PostgreSQL 16 database and a simulated generator. Automated API tests use SQLite and a simulated model transport. Live model quality, real payments, staging TLS, load, accessibility, other browsers, dependency advisories and independent application security assurance remain unverified. A PostgreSQL row lock serializes the final usage check and save after inference. Concurrent requests may incur duplicate provider costs. Size worker and connection pools and test concurrency before public traffic. Large libraries are currently loaded in full.

## Performance planner update

The generation endpoint now returns the set ID and subscription usage. Read the saved plan through GET /sets/{set_id}. New generated_set values are JSON strings containing version, count, minutes, source, preferences and tracks. Existing plain text remains readable. Run the initializer for the new account, access and music pool tables. PUT /sets/{set_id} accepts version and the complete track list. Stale updates return 409. POST /sets/import/csv accepts a JSON object with a csv string. Library list responses omit the full plan.

The planner prioritizes the target energy curve, BPM proximity and compatible Camelot tags. It cannot verify catalogue accuracy or detect audio cue points. Spotify and YouTube links open searches. No automatic streaming, chart feed or licensed catalogue lookup is configured. Test commercial provider credentials and desktop DJ application imports separately.
