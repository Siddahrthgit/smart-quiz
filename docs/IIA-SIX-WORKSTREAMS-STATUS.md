# IIA Six-Workstream Completion Register

**Audit date:** 2026-11-11  
**Audited baseline:** main at `222340caa5c1a7bbb0f9f39a104d0d866cb95655`  
**Status:** Active engineering register. This is not a production-readiness certificate.

## Executive decision

IIA is a working single-container MVP with a unified Gemini adapter and an allowlisted capability executor. It is not yet a fully integrated production platform. The six workstreams below are separate release gates; a green build does not substitute for end-to-end acceptance or production verification.

## 1. Durable database and migration

**Observed:** `apps/server/src/data/store.ts` loads and rewrites a JSON snapshot at `DATA_FILE`. Writes use a temporary file and rename, which reduces partial-file replacement risk. It does not provide transactions, uniqueness constraints, migration history, safe concurrent read-modify-write coordination, or multi-process safety. The Compose volume persists the file across container replacement, not database-level consistency.

**Required completion:**
- Introduce a repository interface so controllers do not depend on mutable exported arrays.
- Select SQLite for the current single-instance VPS; define a PostgreSQL migration path only if multi-instance deployment becomes necessary.
- Add versioned migrations, unique email constraints, foreign keys, transactions and bounded busy-timeout behavior.
- Back up the existing JSON snapshot and uploaded files before migration; implement idempotent import, row-count/hash integrity checks and rollback.
- Test concurrent signup, quiz submission, spreadsheet updates, process restart, backup and restore.
- Keep the JSON snapshot read-only until migration verification and a recovery window have passed.

**Current implementation:** PR #80 now provides a versioned SQLite importer for both `store.json` and `payments.json`, including workspace and entitlement/order tables, source hashes, pre-migration backups, foreign-key/integrity checks and repeat-safe verification. CI for the latest changes is pending.

**Release state:** BLOCKED — runtime still reads/writes the two JSON files. No production data migration or SQLite runtime cutover has been run.

## 2. Identity, tenant isolation and authorization

**Observed:** JWT auth, signup/login rate limiting, owner-scoped PDF-generated quiz access and user-scoped exam results exist. Spreadsheet records carry owner and workspace IDs, but the JSON-backed membership model is not a transactional tenant boundary. Every route, export, download, AI context builder and background job still needs an explicit authorization audit. A signed JWT without a user subject was accepted by the mandatory auth middleware before this branch.

**Changes present on the audited main baseline:**
- Mandatory and optional JWT middleware reject string JWT payloads and tokens without a non-empty `id`.
- Quiz submission rejects a missing authenticated user instead of falling back to the demo account `user_1`.
- Middleware tests cover malformed-subject, missing-subject and valid-subject JWTs.
- Stripe checkout requires authentication and binds the session to the verified user ID; client-supplied owner IDs are not used.

**Required completion:**
- Define tenant/workspace roles and derive tenant identity only from verified membership.
- Audit every read/write/delete/download/export/search/AI route for tenant scope.
- Add negative cross-user and cross-workspace tests for PDFs, quiz records, attempts, spreadsheets, conversations, projects and billing.
- Add session revocation/refresh rotation, password reset, email verification and admin MFA before handling confidential business data.

**Release state:** IN PROGRESS — targeted authentication defects fixed in branch; comprehensive tenant isolation is not yet proven.

## 3. Payment lifecycle and entitlements

**Observed:** `/api/business/checkout` creates Stripe Checkout sessions when a secret is configured. No Stripe webhook route, signature verification, idempotent event ledger, entitlement repository, cancellation/expiry/refund handling or verified purchase-to-account fulfillment route was found in the server route tree.

**Current implementation:** Stripe checkout requires a verified account and places that account ID in `client_reference_id` and session metadata. This associates a future verified event with an account; it does not grant access. Khalti has a separate JSON-backed server-side lookup and entitlement flow, which also needs migration into the durable datastore.

**Required completion:**
- Implement raw-body Stripe webhook signature verification using the configured endpoint secret.
- Persist webhook event IDs with a unique constraint and process each event idempotently.
- Verify checkout completion, subscription changes, payment failures, cancellation, refunds and disputes.
- Map verified events to account-scoped entitlements and enforce entitlements server-side.
- Never unlock a plan from a browser success URL or session ID alone.
- Test with Stripe test-mode fixtures and replayed/out-of-order events before enabling live checkout.

**Release state:** BLOCKED — do not treat payment as entitlement; do not launch live subscriptions until webhook fulfillment is implemented and tested.

## 4. Engineering Projects, CAD, MEP and custom deliverables

**Observed:** The current server route tree contains quiz, results, upload, chat, Dia, analytics, capabilities and spreadsheets. No dedicated engineering project/sample-library, project intake, CAD/MEP/BIM generation, drawing revision, BOQ/estimate, QA record or project delivery routes were found. The capability registry has an engineering category but no registered engineering capability.

**Required completion:**
- Add a versioned project domain model: project type, discipline, jurisdiction/standard, assumptions, input files, deliverables, revision, reviewer and acceptance status.
- Separate curated engineering sample projects from custom client work.
- Support drawing/document upload, preview and controlled download; record provenance and revision history.
- Build discipline-specific workflows for Civil/Structural, Geotechnical, MEP and other domains as distinct validated templates.
- Generate editable deliverables only through explicitly supported formats and libraries; do not claim DWG/Revit authoring unless the produced files pass format-specific validation.
- Include calculations, units, assumptions, source references, drawing schedules and QA checklists. AI output must be marked draft and require qualified professional review before construction use.
- Add acceptance tests using real representative files and domain-expert review.

**Release state:** BLOCKED — no end-to-end engineering project workflow is present in the audited API route tree.

## 5. Capability catalogue and execution coverage

**Observed:** The registry contains 11 definitions against a target of 1,000. One capability is marked implemented; ten are planned. The executor allowlists only `IIA-0001`. The 1,000 figure is a target, not current availability.

**Required completion:**
- Keep registry status truthful and expose only tested handlers as executable.
- For every executable entry define typed input/output schemas, permission policy, risk class, timeout, cost budget, audit event, handler and tests.
- Require explicit human approval for external side effects, publishing, payments, engineering issue-for-construction outputs and destructive actions.
- Add per-user/workspace usage budgets and durable run state before broadening public access.
- Add evaluations and regression fixtures for groundedness, prompt injection, file parsing and failure recovery.
- Expand one validated workflow at a time; never inflate counts with aliases or placeholder labels.

**Release state:** IN PROGRESS — PR #75 unified the Gemini provider and merged the allowlisted executor; PR #78 routed PDF quiz generation through the same adapter. Catalogue coverage remains small by design. The chat, Dia and quiz controllers use the shared Gemini HTTP client.

## 6. Production deployment, monitoring and recovery

**Observed:** Docker Compose separates IIA host port 3001 from StudyPDF port 3000 and persists JSON data and uploaded files in named volumes. The deployment workflow is manual and checks a pinned SSH host fingerprint, local tracked changes, disk space and API smoke responses. This repository workflow cannot prove the live VPS state unless an authorized deployment run actually completes.

**Required completion:**
- Confirm the actual VPS commit, container image, compose config, mounted volumes, reverse-proxy upstreams, disk/memory headroom and secret configuration.
- Add dependency-aware readiness distinct from process liveness.
- Verify public HTTPS health, authenticated route behavior, upload/download, Gemini configuration and payment webhook reachability.
- Verify backup timer execution, encrypted off-host backup, retention and a tested restore to an isolated environment.
- Add alerting for uptime, disk pressure, backup failure, API error rate, Gemini quota and webhook delivery failures.
- Complete a rollback drill and document operator recovery steps.

**Release state:** BLOCKED — live VPS deployment and recovery have not been verified by this audit. Do not deploy automatically from this branch.

## Immediate implementation order

1. Complete CI and review for the combined JSON/payment-ledger SQLite importer in PR #80.
2. Define repository interfaces and implement a tested runtime cutover from both JSON ledgers with compatibility, backup and rollback guarantees.
3. Implement tenant-scoped domain access and negative cross-user/workspace isolation tests.
4. Implement Stripe webhook verification and unify Stripe/Khalti entitlements in durable storage before enabling live checkout.
5. Build the first engineering sample/custom-project vertical with real deliverable validation and human review boundaries.
6. Add the first engineering capability only after its workflow, review gates and tests exist.
7. Run an explicitly approved production deployment, health check and restore drill.

## Non-negotiable release rule

A feature is complete only when the implementation, automated tests, end-to-end acceptance evidence and operational behavior agree. Documentation, UI labels, green compilation and an AI-generated answer alone are not completion evidence.
