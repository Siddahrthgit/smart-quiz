# IIA deployment and operations

**Deployment model:** preserve the existing single-container modular monolith on the current VPS. IIA and StudyPDF remain separate containers, volumes and host ports. Production deployment is manual and must be approved after CI passes.

## Current runtime

- Next.js web application and Express/TypeScript API run in the same Docker image.
- Gemini is the only model provider. Keep credentials server-side in `.env`.
- Production persistence is SQLite at `/app/data/iia.sqlite`; the JSON files are migration inputs and local compatibility storage, not the production source of truth.
- Project metadata, durable jobs, artifacts, approval state, audit events and usage records use SQLite.
- The payment ledger uses targeted SQLite operations in the current architecture branch. Order completion and 30-day entitlement renewal are committed together in a SQLite transaction.
- The broader legacy user/quiz/document/spreadsheet store still uses snapshot-rewrite persistence in SQLite mode. It remains a concurrency/lost-update risk and must be migrated to targeted repositories before multi-process or high-concurrency operation.
- Uploaded files and generated artifacts live under `/app/uploads`.
- The worker processes only explicitly allowlisted capability IDs. A registered/planned catalogue item is not executable merely because it appears in the UI.

## Product and payment boundaries

- Dia Pro at NPR 500 for 30 days and individual products around USD 1–2 are planned pricing targets, not active offers.
- New Khalti checkout is retired: `POST /api/payments/khalti/initiate` returns HTTP 410. Only previously created pending Khalti transactions remain eligible for server-side verification through the return/status routes.
- Do not initiate new payments or grant access from a browser redirect. The Khalti secret/API configuration is relevant only if legacy pending transactions still need verification.
- All Stripe checkout is disabled: `/api/business/checkout` returns HTTP 503 and does not create a Checkout Session. Signed webhook verification, idempotent event handling, refunds/reconciliation and verified service/entitlement fulfilment must be implemented before enabling it.
- The former 1,000-item catalogue target has been removed. IIA World must be generated from the actual capability registry and show only registered entries with truthful lifecycle status.
- Book Builder is currently a bounded Gemini manuscript-draft workflow submitted as a project job with explicit approval. It does not yet provide chapter-by-chapter resumability or PDF/DOCX/EPUB export.
- CAD/BIM, structural design, engineering drawings, BOQ and custom engineering delivery are not production-verified capabilities.

## Shared VPS port separation

StudyPDF owns host port `3000`; IIA uses host port `3001`. Compose maps the IIA container's internal port 3000 to `127.0.0.1:3001` by default. Do not change IIA back to host port 3000 on the shared VPS.

The reverse proxy should route:
- `dia4ai.com` → `127.0.0.1:3001`
- `studypdf.duckdns.org` → `127.0.0.1:3000`

The repository deployment workflow verifies the pinned VPS SSH host fingerprint, but it does not edit Caddy configuration. Confirm the actual upstreams on the VPS before deployment.

## Required production configuration

Create `.env` on the VPS. Never commit secrets or paste them into chat.

- `NODE_ENV=production`
- `JWT_SECRET`: unique random secret, at least 32 bytes.
- `IIA_DATA_BACKEND=sqlite`
- `SQLITE_DATA_FILE=/app/data/iia.sqlite`
- `DATA_FILE=/app/data/store.json` (retained as the controlled migration source/fallback path)
- `PAYMENTS_DATA_FILE=/app/data/payments.json` (legacy payment migration source)
- `UPLOADS_DIR=/app/uploads`
- `PORT=5000`, `WEB_PORT=3000`
- `API_PROXY_TARGET=http://127.0.0.1:5000`
- `GEMINI_API_KEY`: Gemini provider key; server-side only.
- `GEMINI_MODEL`: optional approved Gemini model override.
- `GEMINI_WEB_SEARCH_MODEL`: optional approved Gemini model for requests that explicitly require Google Search grounding; defaults are handled server-side.
- `KHALTI_SECRET_KEY`: legacy verification key only while previously initiated pending Khalti orders remain.
- `KHALTI_API_BASE_URL`: approved HTTPS Khalti API base for legacy pending-order verification. Development may default to the sandbox; production never silently falls back to the sandbox.
- `IIA_PUBLIC_URL`: canonical HTTPS IIA return URL.
- `TRUST_PROXY_HOPS=1` when the app is behind the single trusted Caddy proxy; adjust only after verifying the actual proxy chain.
- `CORS_ORIGIN`: comma-separated explicit origins only if cross-origin browser access is required.
- `IIA_WORKER_DISABLED=true` only for a deliberate maintenance/test window.
- `IIA_WORKER_INTERVAL_MS`: optional worker polling interval; defaults to a bounded 1.5 seconds.
- `IIA_HOST_PORT=3001`: optional host-side port override. Do not set it to 3000 while StudyPDF uses that port.

The production server refuses startup without a strong JWT secret, the SQLite backend and an existing SQLite database file.

## Controlled migration and manual deployment

The GitHub Actions deployment workflow is manually dispatched for application releases. A push that changes only `.github/workflows/deploy-vps.yml` on `main` also runs the workflow so deployment-safety corrections take effect. Do not deploy a feature branch directly. Merge only after the latest CI, frontend build, Docker build, smoke tests and security audit pass.

On the VPS, preserve the current `.env`, data volume and uploads volume. The workflow:
1. verifies the pinned ED25519 host fingerprint and SSH key
2. checks for tracked local changes and free disk space
3. fetches and fast-forwards `main`
4. builds the app image
5. stops only the IIA app for the short migration window
6. bootstraps JSON only for a genuinely new database, otherwise backs up the existing SQLite file and runs the missing schema migrations sequentially from v2 through v5
7. starts the app and checks internal health plus the shared assistant validation response
8. checks the public HTTPS health endpoint

Manual equivalent commands, only during an approved maintenance window:

```sh
set -euo pipefail
cd /home/deploy/iia
git status --short
git fetch origin
git switch main
git pull --ff-only origin main
docker compose config -q
docker compose build app
docker compose stop app
app_stopped=true
trap 'rc=$?; if [ "$app_stopped" = true ]; then docker compose up -d app || echo "WARNING: app restart failed; inspect the container before proceeding."; fi; exit "$rc"' EXIT

# Bootstrap JSON only when this is a genuinely new installation.
db_state="$(docker compose run --rm --no-deps app node -e "const fs=require('node:fs'); console.log(fs.existsSync('/app/data/iia.sqlite') ? 'EXISTS' : 'MISSING')")"
case "$db_state" in
  MISSING)
    docker compose run --rm --no-deps app node apps/server/scripts/migrate-json-to-sqlite.cjs
    ;;
  EXISTS)
    # Stop the app first, then checkpoint, verify and back up the existing DB.
    docker compose run --rm --no-deps app node -e "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync('/app/data/iia.sqlite'); try { const cp=db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').get(); if(cp.busy!==0) throw new Error('WAL checkpoint is busy'); const check=db.prepare('PRAGMA integrity_check').get().integrity_check; if(check!=='ok') throw new Error('SQLite integrity check failed: '+check); console.log(check); } finally { db.close(); }"
    docker compose run --rm --no-deps app sh -lc 'stamp=$(date -u +%Y%m%dT%H%M%SZ); cp -p /app/data/iia.sqlite "/app/data/iia.sqlite.predeploy-$stamp.bak"'
    ;;
  *)
    echo "Could not determine SQLite database state; refusing migration."
    exit 1
    ;;
esac

sqlite_version() {
  docker compose run --rm --no-deps app node -e "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync('/app/data/iia.sqlite',{readOnly:true}); try { console.log(db.prepare('PRAGMA user_version').get().user_version); } finally { db.close(); }"
}
schema_version="$(sqlite_version)"
if ! [[ "$schema_version" =~ ^[0-9]+$ ]] || [ "$schema_version" -gt 5 ]; then
  echo "Invalid or newer SQLite schema version: $schema_version"
  exit 1
fi
if [ "$schema_version" -lt 2 ]; then docker compose run --rm --no-deps app node apps/server/scripts/migrate-sqlite-v2.cjs; fi
schema_version="$(sqlite_version)"
if [ "$schema_version" -lt 3 ]; then docker compose run --rm --no-deps app node apps/server/scripts/migrate-sqlite-v3.cjs; fi
schema_version="$(sqlite_version)"
if [ "$schema_version" -lt 4 ]; then docker compose run --rm --no-deps app node apps/server/scripts/migrate-sqlite-v4.cjs; fi
schema_version="$(sqlite_version)"
if [ "$schema_version" -lt 5 ]; then docker compose run --rm --no-deps app node apps/server/scripts/migrate-sqlite-v5.cjs; fi
test "$(sqlite_version)" = "5"

docker compose up -d app
app_stopped=false
trap - EXIT
docker compose ps
docker compose logs --tail=100 app
curl -fsS http://127.0.0.1:3001/api/health
curl -fsS https://dia4ai.com/api/health
```

Do not use `docker compose down -v`; it deletes named data volumes. Do not prune volumes or remove the old JSON backups as part of routine deployment.

## Backups and recovery

- Back up the SQLite database and uploads volume together. Use SQLite's backup API or a safe checkpoint/consistent-copy procedure; do not assume copying only the main DB file while WAL writes are active is a valid backup.
- Keep encrypted off-host backups with retention and verify that the backup job actually ran.
- Restore into an isolated directory/container first; run `PRAGMA integrity_check` and `PRAGMA foreign_key_check`, then verify row counts, project artifacts and entitlement records.
- The runbook is `docs/IIA-PRODUCTION-RECOVERY-RUNBOOK.md`.
- A successful CI smoke test is not evidence that the live VPS backup or restore has been tested.

## Health and monitoring

- `GET /api/health` is currently a basic process/API liveness response. It does not prove Gemini availability, payment-provider reachability, queue health, storage headroom or backup status.
- The uptime workflow checks the public health endpoint, homepage, business page and that unauthenticated uploads are rejected.
- Monitor disk, memory, CPU, API errors, Gemini quota/latency, payment verification failures, worker retries and backup age.
- A live deployment, public HTTPS check, provider credentials and recovery drill must be explicitly verified before calling production ready.

## Current known release blockers

1. Replace the broader SQLite snapshot-rewrite mutations with targeted transactional repositories and add concurrent-write tests.
2. Finish payment refunds, disputes, reconciliation, expiry/cancellation handling and a durable provider event ledger. Stripe remains disabled.
3. Implement a generic policy-enforced workflow runner with durable per-step state; current worker dispatch is capability-specific.
4. Complete IIA World with registry-backed capability notes and truthful live/planned states.
5. Complete Business, Learn and Projects end-to-end journeys.
6. Build real engineering project/drawing/BOQ deliverables with format validation and qualified human review.
7. Complete Book Builder chapter orchestration and PDF/DOCX/EPUB output.
8. Verify production secrets, VPS commit/image, Caddy upstreams, backups, restore and live acceptance checks.

See `docs/IIA-ARCHITECTURE-COMPLETE-MAP.md` for the current architecture status and completion gates.
