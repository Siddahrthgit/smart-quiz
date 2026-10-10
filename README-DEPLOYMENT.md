# Single-container deployment

This branch is deployment scaffolding for the existing Next.js frontend and Express API. No public deployment or infrastructure changes are performed automatically.

## Known limitations

- A root npm lockfile is still missing, so dependency installs are not yet fully reproducible.
- User, quiz, attempt, and upload metadata are now stored in a JSON file at `DATA_FILE` (default `/app/data/store.json`) and are persisted across restarts when the `iia_data` Docker volume is mounted. This is a small single-instance store, not a substitute for a transactional database under concurrent/high-volume production load.
- Uploaded PDF file bytes persist in the `uploads_data` Docker volume.
- A basic server-side Gemini text chat endpoint is implemented at `POST /api/chat`. Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` on the server.
- PDF uploads are now checked for a `%PDF-` signature, text-extracted, and used as context for IIA chat. Scanned-PDF OCR, chunking/retrieval, page-level citations, web research, and controlled agent tools are not implemented yet.
- Uploaded PDFs are no longer served from a public static `/uploads` URL. However, uploads and the document-question endpoint are not yet bound to authenticated user ownership, so this is not yet suitable for confidential documents or a public multi-user service.
- The current authentication and demo data model need a security review before public production use.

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

The Docker build and CI currently use `npm install` because no root `package-lock.json` is committed yet. Builds and smoke tests pass, but dependency resolution is not fully reproducible until a root lockfile is generated and validated. The Docker base image and CI use Node.js 22 LTS.
