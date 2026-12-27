# Cloudflare Migration — Stage 0 Runtime Inventory

**Repository:** `Siddahrthgit/smart-quiz`  
**Branch:** `cloudflare-full-stack-migration`  
**Inspection:** source files on the migration branch; no runtime build or staging deployment has been performed.

## Application entry points

- `apps/web`: Next.js 16.4 / React 19.3 workspace.
- `apps/server`: Express 4 / TypeScript API workspace.
- Root scripts build the server and web separately; `scripts/start.cjs` launches two Node child processes.
- `apps/web/next.config.mjs` rewrites `/api/:path*` to `API_PROXY_TARGET`, defaulting to localhost port 5000.
- `apps/server/src/server.ts` registers API routers and starts the API listener plus the IIA worker.

## API route inventory

The Express server currently mounts these route modules:

- agents
- analytics
- assistant shared
- auth
- capabilities
- capability execution
- chat
- competitors
- Dia bridge
- Dia
- payments
- projects
- results
- schedules
- social
- spreadsheets
- quizzes
- uploads

The route modules should be migrated incrementally behind a Workers-compatible handler while preserving authentication, rate limits, request validation, response formats and access controls. A one-shot conversion is not justified.

## Runtime blockers and adaptation work

### Persistence
- `sqlite.runtime.ts` and `scheduler.runtime.ts` use `node:sqlite` via `DatabaseSync`, plus filesystem path checks.
- `store.ts` and other domain stores use process-level arrays/snapshots and Node filesystem JSON persistence in compatibility paths.
- Workers must use D1 bindings and asynchronous SQL APIs; the existing synchronous `node:sqlite` implementation cannot be carried over unchanged.
- Add D1 repository interfaces and schema migrations before porting domain routes.
- Existing SQLite-to-D1 conversion needs a dedicated export/import tool and reconciliation report; a raw file copy is not a D1 migration.

### Uploads and artifacts
- `upload.routes.ts` uses Multer disk storage and creates a local uploads directory.
- Upload and generated artifact paths are persisted as local filesystem paths.
- Replace local disk writes/reads with R2 object operations, preserving PDF validation, 10 MB limit, authorization and private downloads.
- Inspect PDF extraction dependencies and runtime support before choosing an extraction strategy; do not assume Poppler/Tesseract binaries can run inside a normal Worker.

### Background work
- `iia.worker.ts` is a polling loop using `setInterval`, synchronous SQLite job/schedule claims, filesystem artifacts and lease heartbeats.
- `scheduler.runtime.ts` is also SQLite-specific.
- Move durable job dispatch to Queues and multi-step execution to Workflows where appropriate. Preserve idempotency, retries, lease/claim semantics, user ownership and approval gates.
- Social autopilot publishing is part of scheduled background processing and requires separate provider/secret review.

### AI provider
- `gemini.service.ts` uses server-side `fetch`, environment variables, timeout/abort, retry and fallback logic.
- This HTTP client is closer to Workers-compatible, but environment access, secrets, timeouts and provider quotas must be tested in the target runtime.
- Keep Gemini credentials server-side.

### Authentication and security
- Authentication uses existing controllers/middleware and JWT configuration. Inspect password hashing, token signing/verification, cookie/header handling and rate limits for Workers compatibility.
- Preserve security headers, CORS allowlists, workspace ownership checks and private document access.
- Do not weaken auth to make staging work.

### Payments
- Current repository documentation says Stripe checkout is disabled and new Khalti initiation is retired; do not enable either as part of infrastructure migration.
- Payment records and entitlements are critical data and require row-count/key reconciliation and server-side verification after import.

## Frontend adapter decision

Cloudflare's current documentation recommends evaluating **vinext** as the default Next.js-on-Workers path, while documenting **OpenNext** as an alternative for existing Next.js applications. The repository is on Next.js 16.4, so choose only after running compatibility checks against the actual routes, server components, server actions, middleware, image handling and dependency graph.

Do not add a deployment adapter blindly. The first implementation step should run the official migration/compatibility workflow on this branch and review its proposed changes. Keep ordinary `next dev` and the current Docker build working.

### Frontend source review and probe

- Confirmed `apps/web/package.json` declares Next.js `^16.4.0` and React/React DOM `^19.3.0`.
- The app uses the App Router with multiple public and authenticated route groups, plus generated `robots.ts` and `sitemap.ts` routes.
- `apps/web/proxy.ts` exports the Next.js 16 `proxy` function and rewrites the root path for the legacy `iia.duckdns.org` host. This behavior needs an explicit staging test.
- `apps/web/app/layout.tsx` calls async `headers()` to inspect the request host, includes `next/script`, and emits JSON-LD and analytics/ad scripts. The request-header dependency makes the root layout request-sensitive; verify rendering and caching behavior on Workers.
- `next.config.mjs` contains a rewrite to the separate Express API via `API_PROXY_TARGET`. That target is not a deployable Workers API by itself; the frontend staging configuration must use an explicit service binding or a separately hosted staging API.
- Added `.github/workflows/cloudflare-vinext-check.yml` on this branch. It runs `npx --yes vinext check` after installing the existing locked dependencies. It does not run a deployment or modify Cloudflare resources.
- The workflow file is committed, but a corresponding Actions run has not yet been verified. Treat the compatibility result as pending until GitHub reports the run and its output.

### Staging API boundary

The current Express entry point is not Workers-ready: it imports Node filesystem/path modules, starts an HTTP listener, creates local upload directories, and launches a polling worker. A separate minimal Worker now exists under `infra/cloudflare/api-staging/`:

- Worker name: `dia4ai-api-staging`, with `workers_dev` enabled and no custom domain/route.
- Implements only `GET` and `HEAD /api/health`; all other paths return 404.
- Imports no Express, D1, R2, secrets, production data, or existing API route modules.
- The compatibility workflow includes a Wrangler `--dry-run` bundle validation; this does not deploy the Worker.
- Do not point the frontend at the production hostname or attempt to run the Express process inside the frontend Worker.

## Immediate implementation order

1. Capture baseline CI/build/test status on this branch.
2. Run and review Next.js-on-Workers compatibility checks; select vinext or OpenNext based on measured compatibility.
3. Build an isolated staging frontend Worker with no production domain binding.
4. Add a separate Workers API entry point and migrate one low-risk health/read-only route first.
5. Add D1/R2 adapters and tests before moving stateful/authenticated routes.
6. Port background processing only after durable data contracts and idempotency tests exist.

## Explicitly not done

- No Cloudflare Worker has been deployed from this branch.
- No D1 database or R2 bucket has been created.
- No production data has been copied or modified.
- No secrets have been added.
- No production DNS, Cloudflare records or `main` branch changes have been made.
- No build/test pass is claimed from source inspection alone.
