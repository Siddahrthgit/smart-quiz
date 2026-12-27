# Cloudflare Full-Stack Migration Plan

**Status:** planning and compatibility assessment  
**Target:** Cloudflare Workers, D1, R2 and Queues/Workflows  
**Source application:** Next.js frontend + Express/TypeScript API in this repository

This plan is intentionally staged. It does not authorize production DNS changes, data deletion, payment activation, or a cutover before acceptance tests pass.

## Current verified repository shape

- The web workspace uses Next.js 16 and React 19.
- The API workspace uses Express 4 and TypeScript.
- The current runtime starts the Express API and Next.js server as two Node.js child processes in one container.
- The Next.js rewrite proxies `/api/*` to an Express origin, defaulting to `http://127.0.0.1:5000`.
- The production persistence adapter imports Node filesystem/path APIs and `node:sqlite`; it is not directly compatible with the Workers runtime.
- Upload handling currently uses Multer and filesystem-backed paths.
- A background worker is started from the Express server process.
- Current production instructions assume Docker, persistent local volumes, SQLite and a VPS. They are not a Cloudflare deployment guide.
- The repository documents known incomplete payment lifecycle, concurrency, and product acceptance work. Migration must not imply these are complete.

## Target runtime

1. **Web:** Next.js on Cloudflare Workers using the supported OpenNext Cloudflare adapter.
2. **API:** migrate Express routes behind a Workers-compatible request handler. Preserve route contracts and middleware behavior; do not assume a Node server can run unchanged in Workers.
3. **Database:** Cloudflare D1 with explicit schema migrations and repository adapters. Do not copy the SQLite file directly into D1 or run SQLite-specific `node:sqlite` code in Workers.
4. **Files:** Cloudflare R2 for uploaded PDFs and generated artifacts. Preserve private-by-default access and authorization checks.
5. **Background work:** Cloudflare Queues and/or Workflows, with durable job state, retries, idempotency and explicit approval gates.
6. **Secrets:** Worker secrets for server-side provider credentials. Never expose secrets to browser bundles or commit them.
7. **Observability:** structured logs, health checks, deployment environment separation and rollback notes.

## Work stages and gates

### Stage 0 — inventory and baseline
- Map all Express routes, middleware, filesystem use, SQLite queries, migrations, worker handlers, scheduled jobs, environment variables and upload/download paths.
- Record current CI status and baseline build/test results.
- Identify schema/data compatibility, auth/session requirements and external service dependencies.
- No production mutations.

### Stage 1 — isolated Cloudflare foundation
- Add Wrangler and OpenNext configuration on this migration branch only.
- Create a non-production Worker deployment target.
- Add D1 and R2 bindings/configuration for a staging environment.
- Keep existing Docker/VPS configuration intact.
- Do not point the production domain at staging.

### Stage 2 — API and storage adapters
- Introduce runtime-neutral service/repository interfaces.
- Implement D1 repositories and versioned D1 migrations.
- Implement R2 upload, private retrieval and deletion flows.
- Adapt API routes and authentication for Workers request/runtime constraints.
- Replace process-local background execution with durable queue/workflow handlers.
- Preserve existing endpoint contracts where practical and document intentional changes.

### Stage 3 — data migration tooling
- Build a repeatable, resumable export/import process from a verified SQLite backup to D1.
- Validate row counts, key relationships, ownership/workspace boundaries, timestamps, payment/entitlement records and representative document metadata.
- Transfer uploaded files to R2 with checksums and metadata reconciliation.
- Never migrate from a live, uncheckpointed SQLite file; use a consistent backup and preserve the source unchanged.
- No production import until a dry run succeeds and the user approves the migration window.

### Stage 4 — staging acceptance
- Verify build and deploy, homepage and app routes, signup/login, authorization, quizzes, PDF upload/extraction, projects/jobs/artifacts, AI provider calls, downloads, rate limits, and background retries.
- Verify tenant isolation and private file access.
- Exercise failure paths, duplicate events, idempotency and rollback.
- Confirm known disabled/incomplete payment features remain disabled.
- Test on staging with synthetic or approved test data, not production customer data.

### Stage 5 — production cutover
- Require passing CI and staging acceptance, verified backups, reviewed migration report, rollback plan and explicit user approval.
- Import production data during a controlled window.
- Verify production health and critical user journeys before changing DNS.
- Change DNS only after the new production Worker and bindings are ready.
- Keep the previous backup and source artifacts available for recovery.

## Non-goals and safeguards

- Do not delete or rewrite the existing Docker/VPS deployment path during the migration.
- Do not modify production DNS or Cloudflare records as part of branch preparation.
- Do not enable Stripe/Khalti checkout or claim payments are production-ready.
- Do not expose uploaded files publicly.
- Do not copy secrets into GitHub.
- Do not claim the app is deployed, production-ready, or data-migrated until evidence exists.

## Immediate next engineering task

Complete the Stage 0 inventory and add the smallest safe Cloudflare/OpenNext staging configuration only after the framework/runtime compatibility and current build baseline have been verified.
