# Single-container deployment

This branch packages the existing Next.js frontend and Express API into one Docker container. IIA and StudyPDF must remain separate services with separate data volumes and host ports.

## Implemented

- Root `package-lock.json`; CI and Docker use `npm ci` for reproducible dependency installs.
- Account signup/sign-in, JWT-protected chat and uploads, and per-account PDF ownership checks.
- User, quiz, attempt, upload metadata, spreadsheets, workspace memberships, projects and Dia conversations stored in durable SQLite at `DATA_FILE` (default `/app/data/store.sqlite`); existing legacy JSON data is migrated on first load when present. Uploaded bytes persist in the `uploads_data` Docker volume.
- Gemini chat endpoint at `POST /api/chat`; configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL`.
- Trusted server-to-server companion endpoint at `POST /api/assistant/ask`, guarded by `IIA_SHARED_ASSISTANT_KEY`.
- Selectable-text PDF extraction, page-indexed text, lightweight keyword-based page retrieval, and requested page citations in PDF answers.
- Optional web research via Gemini Google Search grounding.
- CI builds backend and frontend, builds the Docker image, and smoke-tests the container/API proxy.

## Shared VPS port separation

StudyPDF uses host port `3000`; IIA uses host port `3001`. Compose maps the IIA container's internal port 3000 to `127.0.0.1:3001` by default. This prevents an IIA deploy from trying to bind StudyPDF's port. Do not change IIA back to host port 3000 on the shared VPS.

The reverse proxy should route `integratedia.duckdns.org` to `127.0.0.1:3001` and `studypdf.duckdns.org` to `127.0.0.1:3000`. Confirm these upstreams on the VPS before deployment; this repository does not edit the host reverse-proxy configuration.

## Known limitations

- Scanned-PDF OCR fallback uses Poppler + Tesseract (English), bounded to the first 10 pages. OCR quality varies.
- PDF retrieval is keyword-based, not semantic search; long pages can be truncated. Model-generated citations should be checked against the source.
- Multi-step task mode can make up to five provider calls per request and does not execute arbitrary tools or external actions.
- SQLite is now the durable single-instance store, but the current snapshot-table design still needs schema/versioned migrations and a repository layer before multi-instance scaling.
- This remains an MVP, not a security-audited production service.

## Configure and run

Create `.env` from `.env.example` on the host. Generate unique secrets locally with `openssl rand -base64 48`; do not share or commit them. For VPS deployment, configure GitHub Actions secrets `VPS_HOST` (hostname/IP only, no `https://`), `VPS_USER`, and `VPS_SSH_KEY` (the complete private SSH key). `VPS_SSH_PORT` is optional and defaults to `22` if your SSH service uses a different port.

```sh
docker compose config -q
docker compose build
docker compose up -d
docker compose logs -f app
curl -fsS http://127.0.0.1:3001/api/health
```

Compose binds IIA only to `127.0.0.1:3001` by default. The named volumes `uploads_data` and `iia_data` retain IIA uploaded bytes and records. Avoid `docker compose down -v` because it deletes both volumes.

## Update on VPS

```sh
git fetch origin
git switch main
git pull --ff-only origin main
docker compose config -q
docker compose build
docker compose up -d
docker compose logs --tail=200 app
curl -fsS http://127.0.0.1:3001/api/health
```

## Runtime variables

- `JWT_SECRET`: production-required, unique random value of at least 32 bytes.
- `NODE_ENV=production`.
- `API_PROXY_TARGET=http://127.0.0.1:5000`: internal Next.js rewrite target, not a browser setting.
- `PORT=5000`, `WEB_PORT=3000`, `UPLOADS_DIR=/app/uploads`, and `DATA_FILE=/app/data/store.json` are set in Compose.
- `IIA_HOST_PORT`: optional host-side IIA port override; defaults to `3001`. Do not set to `3000` while StudyPDF is running on that port.
- `GEMINI_API_KEY`: required for chat, PDF Q&A, and web research; keep it server-side and never commit the real key.
- `IIA_SHARED_ASSISTANT_KEY`: random secret of at least 32 bytes for trusted companion backends. Configure the same value only on the IIA and companion server environments. Never expose it in browser code.

CI and Docker use `npm ci` with the committed lockfile. The Docker base image and CI use Node.js 22 LTS.
