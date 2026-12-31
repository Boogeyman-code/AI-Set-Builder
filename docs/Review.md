# Release review

Baseline main 2df21754fe0e2ccf8e6e0fa642f52f38897e5f8e. Inventory reconstructed from the two GitHub commits and revision-pinned file reads. Baseline Vite build succeeded with one 601 kB JS chunk. ESLint reported five errors across CreateSet, Dashboard, MyLibrary, Profile and subscription.

## Completed

- Connected the four event fields, mood, energy and notes to Ollama. Removed synthetic fallback output. Reject incomplete or empty responses and commit generation and usage together.
- Replaced stub settings, made profile and library data account-specific, added password change, sign-out, set detail URLs, empty states, copy and TXT export. Replaced fixed-width sidebar with wrapping navigation. Consolidated the old page components, duplicate services and unused template assets.
- Replaced conflicting free limits with one successful lifetime generation following the active subscription service. Kept displayed Pro prices of ₹549 monthly and ₹4,999 yearly. No checkout, billing, renewals or payment collection. No premium provider, PDF or Rekordbox fulfillment. These require product approval and integration work before selling Pro.
- Replaced sample users and orders SQL with a schema initializer. Removed unused code stubs. Added configuration, request constraints, account ownership filters, short-lived bearer sessions, server logout and an Nginx deployment template. No admin interface or role hierarchy exists in this release.
- Replaced five lint failures with a clean lint run. Split page bundles by route. Tests cover registration, login, profile, password changes, plan display data, failed generation, successful generation, quota, persistence, deletion and logout.

## API and compatibility

Mount the backend under /api via the proxy. POST /auth/register and /auth/login and GET /payments/plans and / are public. Send the returned access_token as a Bearer token on all other routes. The client uses tab session storage. Previous tokens are invalid after the upgrade. Existing bcrypt hashes are retained. Existing users with passwords over 72 UTF-8 bytes require support before migration.

- GET /users/me, PUT /users/password with current and replacement, POST /users/logout.
- GET /dashboard/ returns name, total_sets, usage, available and recent_sets.
- GET /sets/ lists the signed-in library. GET /sets/my-sets/{user_id} remains as an owner-only compatibility route. GET and DELETE /sets/{set_id} open and remove a saved result.
- POST /sets/generate-and-save accepts event_type, genre, duration, crowd_type and optional mood, energy and notes. Legacy /sets/save, /sets/generate and /sets/generate-ai were retired. Migrate external clients before rollout.

## Verification boundaries

Chromium at 390 and 1440 px completed registration, login, generation, detail and navigation using a temporary PostgreSQL 16 database and a simulated generator. Automated API tests use SQLite and a simulated model transport. Live model quality, real payments, staging TLS, load, accessibility, other browsers, dependency advisories and independent application security assurance remain unverified. A PostgreSQL row lock spans model inference. Size worker and connection pools and test concurrency before public traffic. Large libraries are currently loaded in full.
