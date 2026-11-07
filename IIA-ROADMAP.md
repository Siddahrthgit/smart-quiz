# IIA (Integrated Intelligence Agent) — Product & Engineering Roadmap

## Mission

Turn this repository into one self-hostable AI assistant named **IIA**, with one codebase and a single Docker deployment. The existing Next.js app remains the user interface and the Express/TypeScript app remains the API. Build incrementally; do not replace working application code with a copied public repository.

## Architecture completion status

The branch now contains the core architecture boundaries required for continued implementation: durable SQLite persistence with an explicit migration marker, repository contracts, a server-side Gemini provider adapter, page-aware knowledge chunking/retrieval primitives, and a typed/validated agent tool registry with bounded execution. These are real code modules covered by backend tests.

This does **not** mean every product capability is implemented. Product capabilities remain truthful in the capability registry. Business billing, customer/supplier records, full accounting, Learn notes/drawing/graph editors, Workplace publishing/moderation, payment webhooks, email verification/password recovery, and production-grade multi-instance storage are separate implementation work.

## Current branch reality

Implemented and present:
- Account signup/login with bcrypt password hashing and seven-day JWT bearer tokens.
- Durable SQLite snapshot persistence for users, quizzes, attempts, upload metadata, spreadsheets, workspace memberships, projects, Dia conversations and inventory.
- Explicit SQLite migration tracking (`schema_migrations`) so future storage changes can be versioned rather than silently changing live data.
- Repository contracts under `apps/server/src/db` for incremental extraction of domain persistence from the snapshot store.
- Server-side Gemini provider contract and adapter under `apps/server/src/ai/providers`; Gemini remains the only configured AI provider.
- Knowledge chunking/retrieval primitives under `apps/server/src/knowledge` with page-aware chunk metadata.
- Typed agent tool contracts, registry and bounded runner under `apps/server/src/ai/agent`. Tools are allowlisted, input-validated, timeout-bounded, retry-bounded and confirmation-gated for risky actions.
- Authenticated project/Dia APIs, spreadsheet persistence/versioning, PDF upload validation/extraction, quiz generation, and Gemini-backed chat.
- Workspace membership roles (owner/editor/viewer), workspace-scoped project visibility/edit permissions, and shared spreadsheet role enforcement.
- Inventory CRUD with workspace membership and role checks.
- CI builds backend/frontend and the single-container image and exercises API smoke flows.

The capability registry currently contains **18 truthful entries: 5 implemented, 3 verified and 10 planned**. The requested 1,000-service catalogue is a product target, not a populated catalogue; do not invent placeholder tools or present planned entries as available.

## Target experience

1. **Chat:** clear conversation UI and bounded Gemini requests.
2. **Gemini-first model layer:** all model calls remain server-side behind the provider boundary.
3. **PDF knowledge:** page-aware extraction, chunking and retrieval; answers must distinguish supported claims from uncertainty.
4. **Research:** explicit, rate-limited web-search capability with source URLs; never claim live browsing when unavailable.
5. **Agent orchestration:** typed tools with schemas, timeouts, bounded retries, request budgets and audit logs. Never execute arbitrary shell/code from model output.
6. **Memory:** durable conversations and user-owned documents with deletion and authorization controls.
7. **Reliability:** health/readiness, request IDs, rate limits, bounded uploads, graceful shutdown, tests and CI.
8. **Deployment:** one repository and one Docker image/container for web + API with mounted persistent data. This is suitable for a small single-instance deployment, not high availability.

## Architecture boundaries

- `apps/web`: Next.js interface; same-origin calls to `/api/*`.
- `apps/server`: Express API, auth, orchestration, tool permissions, file processing and persistence.
- `apps/server/src/ai/providers`: AI provider interface and Gemini adapter.
- `apps/server/src/ai/agent`: typed tool contracts, registry and bounded runner.
- `apps/server/src/knowledge`: page-aware PDF knowledge chunking/retrieval primitives.
- `apps/server/src/db`: repository contracts and migration tracking.
- `apps/server/src/routes`: API route layer.
- `scripts/start.cjs`: supervises web and API processes.
- Docker Compose: persistent volume and local-only development port binding.

Keep domain logic out of route handlers. Keep secrets on the server. A model response is untrusted input, not executable authority.

## Remaining product implementation gates

### Identity and account security
- Email verification, password reset, refresh-token rotation/session revocation and MFA remain unimplemented.
- Complete account deletion/export and privacy controls.
- Expand cross-user authorization tests to every private resource.

### Learn Space
- Implement persistent notes/notebooks with versioning.
- Implement editable drawing/diagram data and export.
- Implement graph/chart data and editable output.
- Connect these tools to Dia using native structured data, not image-only output.

### Business Space
- Implement customer/supplier records.
- Implement invoices/receipts, income/expense ledger and reports.
- Implement business billing/subscription entitlements separately from customer invoices.
- Add audit events for consequential business operations.
- Add tax/currency/invoice-number configuration per business tenant.

### Workplace
- Implement publish/unpublish with explicit visibility.
- Implement invitation workflow, comments/activity and conflict-safe edits.
- Add moderation/reporting and public/private isolation.
- Do not advertise real-time collaboration until it exists.

### Dia and agent execution
- Move the existing direct Gemini chat path fully behind the provider adapter.
- Register real read-only tools first, then confirmation-gated write tools.
- Add request-level budgets, audit events and tool result provenance.
- Add explicit workspace context selection before private resource retrieval.
- Add mocked provider tests for timeout, quota, malformed response and grounding behavior.

### Commercial and production
- Implement server-side plan entitlements and usage metering before publishing Pro limits.
- Integrate a payment provider only after business registration/tax/payment eligibility is confirmed.
- Verify webhook signatures and subscription lifecycle, cancellation and refund handling.
- Add backup/restore verification for both SQLite metadata and private uploads.
- Validate deployment secrets and run production smoke tests before release.

## Definition of done

Do not call IIA production-ready until:
- Clean checkout installs from the lockfile.
- CI passes backend tests, frontend build, Docker build and smoke tests on the exact release commit.
- Production startup rejects insecure JWT configuration.
- Health/readiness checks work.
- Mounted database and upload volumes survive restart.
- One real Gemini round-trip works with a configured key while CI uses mocked-provider tests.
- PDF questions are grounded in extracted page content.
- Authorization, malformed upload, rate-limit, timeout and cross-user isolation tests pass.
- No API keys or personal data are committed.
- Commercial claims match actual entitlement/payment implementation.
- StudyPDF remains a separate product and is not falsely presented as a native IIA module.

## Free-tier and cost reality

The source code and local Docker runtime can be free. AI inference, web search, storage, databases and public hosting can have quotas or costs. No architecture change can guarantee unlimited free AI or free always-on hosting.