# Deployment checklist

Keep the release in staging until all applicable items below pass.

- [ ] Provision Python 3.12 and Node 24. Install backend/requirements.txt in an isolated environment. Run npm ci, npm run lint and npm run build in frontend. Serve only frontend/dist. Keep source, logs and .env outside the public directory.
- [ ] Set DATABASE_URL to a private PostgreSQL URL using the postgresql+psycopg2 scheme, JWT_SECRET to a unique random secret from a secret manager, WEB_ORIGIN to the exact HTTPS origin without a trailing slash, OLLAMA_URL to the trusted internal model host and OLLAMA_MODEL to the installed model name. No browser secrets are needed.
- [ ] Back up PostgreSQL and test restoring it. Compare the existing users, sets and subscriptions tables with backend/app/models. Stop if they differ. The initializer only creates missing tables and indexes, including login_sessions. It cannot change existing columns or convert the former demo SQL. Reconcile historical usage and ensure one subscription per user. Run python -m app.database.init from backend with a migration identity. Grant the runtime account only necessary data and sequence privileges.
- [ ] Run python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 under a process supervisor in backend. Use a private model endpoint. Pull the configured model and verify a real generation with a staging account. Treat user notes as data shared with that provider.
- [ ] Set DNS A/AAAA, obtain a certificate with automatic renewal and adapt deployment/nginx.conf for the domain, certificate paths and dist directory. Validate with nginx -t before reload. This template assumes direct client connections. Configure trusted forwarding separately if using a CDN. Expose only HTTPS and HTTP redirect. Rate limits and HSTS require this proxy. Confirm allowed origin, TLS, headers and 429 handling on staging.
- [ ] Verify registration, password change, session expiry, creation, quota, library refresh, download, deletion and failure recovery on target browsers. Confirm backup restoration, monitoring for HTTP failures and model timeouts, alerting, log retention, dependency review and capacity. Keep paid upgrades unavailable pending a provider, verified billing lifecycle, refund policy and premium feature acceptance.
- [ ] Retain the previous application artifact and database backup. For rollback, suspend writes, restore the previous application and reconcile new account and usage records before any database restore. Rotate session secrets when appropriate and require a fresh login.

## Additional V1 prerequisites for a future rollout

- [ ] Install FFmpeg and configure persistent PRIVATE_DIR outside public assets. Back up and restore it together with PostgreSQL. Review media and PDF handling, storage quotas and retention. Confirm the upload proxy allows a 100 MiB track plus 4 MiB proof and form overhead.
- [ ] Configure MAIL_FROM, SMTP_HOST, SMTP_PORT and any required SMTP_USER and SMTP_PASSWORD for STARTTLS. Verify real delivery and recovery before inviting users. Confirm admin ownership and reverify existing accounts.
- [ ] Validate rights and takedown procedures, producer agreements, credits, taxes and settlement terms. Restrict testing to beta access and approved opt-in content. No real money is collected or distributed.
