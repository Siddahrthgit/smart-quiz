# Single-container deployment

This branch is deployment scaffolding for the existing Next.js frontend and Express API. No public deployment or infrastructure changes are performed automatically.

## Known limitations

- No root npm lockfile was present at inspection. A lockfile must be generated and validated before claiming fully reproducible installs.
- `apps/server/src/data/store.ts` uses in-memory arrays for users, attempts, and upload metadata. Only uploaded PDF file bytes can persist through the Docker volume. Restarting loses application records.
- A basic server-side Gemini text chat endpoint is now implemented at `POST /api/chat`. Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in the host environment. PDF text extraction/RAG and web research are not implemented yet.
- Uploads are publicly served from `/uploads`. The upload filter requires both a PDF MIME type and a .pdf filename and limits uploads to 10 MiB, but it does not inspect PDF magic bytes or scan files. Uploaded files are publicly served from `/uploads`; do not upload confidential files. Do not upload confidential files.
- The current authentication and demo data model need a security and persistence review before public production use.

## Configure and run

Create `.env` from `.env.example` on the host. Generate a unique secret locally with `openssl rand -base64 48`; put it in the environment file and do not share or commit it.

```sh
docker compose build
docker compose up -d
docker compose logs -f app
curl -fsS http://127.0.0.1:3000/api/health
```

Compose binds the web app only to `127.0.0.1:3000`. Configure HTTPS at the host reverse proxy before public exposure. PDFs persist in the named volume `uploads_data`; avoid `docker compose down -v` because it deletes that volume.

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
- `PORT=5000`, `WEB_PORT=3000`, `UPLOADS_DIR=/app/uploads` are set in Compose.
- `GEMINI_API_KEY`: required to use IIA chat; keep it server-side and never commit the real key. `GEMINI_MODEL` defaults to `gemini-2.5-flash`.

The Docker build and CI use `npm install` because no root lockfile was present at inspection. This is not fully reproducible; generate and validate a root `package-lock.json` locally, then commit it to this branch before treating builds as reproducible. The Docker base image and CI use Node.js 22 LTS.
