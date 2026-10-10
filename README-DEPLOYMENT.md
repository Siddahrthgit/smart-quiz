# Single-container deployment

This branch is deployment scaffolding for the existing Next.js frontend and Express API. No public deployment or infrastructure changes are performed automatically.

## Known limitations

- A root `package-lock.json` is committed; CI and Docker use `npm ci` for reproducible dependency installs.
- User, quiz, attempt, and upload metadata are stored in a JSON file at `DATA_FILE` (default `/app/data/store.json`) and persist across restarts when the `iia_data` Docker volume is mounted. This is a small single-instance store, not a substitute for a transactional database under concurrent/high-volume production load.
- Uploaded PDF file bytes persist in the `uploads_data` Docker volume.
- A basic server-side Gemini text chat endpoint is implemented at `POST /api/chat`. Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` on the server.
- PDF uploads require authentication, and each uploaded document is tagged with its owning account. IIA chat only retrieves PDF context for that same account. PDFs must contain selectable text; scanned-PDF OCR, chunking/retrieval, page-level citations, web research, and controlled agent tools are not implemented yet.
- Uploaded PDFs are not served from a public static `/uploads` URL. This is still an MVP rather than a security-audited production service: bearer tokens and in-memory rate limits are used, and the JSON-file store is single-instance only. Do not use it for highly sensitive documents or high-volume multi-instance deployment before a security review and transactional database migration.

## Configure and run

Create `.env` from `.env.example` on the host. Generate a unique secret locally with `openssl rand -base64 48`; put it in the environment file and do not share or commit it.

```sh
docker compose build
docker compose up -d
docker compose logs -f app
curl -fsS http://127.0.0.1:3000/api/health
```

Compose binds the web app only to `127.0.0.1:3000`. Configure HTTPS at the host reverse proxy before public exposure. The named volumes `uploads_data` and `iia_data` retain uploaded bytes and application records. Avoid `docker compose down -v` because it deletes both volumes.

## Update on VPS

```sh
git fetch origin
git switch deploy/single-container
git pull --ff-only origin deploy/single-container
docker compose build
docker compose up -d
docker compose logs --tail=200 app
curl -fsS http://127.0.0.1:3000/api/health
```

## Runtime variables

- `JWT_SECRET`: production-required, unique random value of at least 32 bytes.
- `NODE_ENV=production`.
- `API_PROXY_TARGET=http://127.0.0.1:5000`: internal Next.js rewrite target, not a browser setting.
- `PORT=5000`, `WEB_PORT=3000`, `UPLOADS_DIR=/app/uploads`, and `DATA_FILE=/app/data/store.json` are set in Compose.
- `GEMINI_API_KEY`: required to use IIA chat; keep it server-side and never commit the real key. `GEMINI_MODEL` defaults to `gemini-2.5-flash`.

A root `package-lock.json` is committed. CI and Docker use `npm ci` so they install the dependency tree recorded in the lockfile. The Docker base image and CI use Node.js 22 LTS.
