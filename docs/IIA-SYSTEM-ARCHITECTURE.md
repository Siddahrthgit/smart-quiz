# IIA System Architecture

**Status:** Target architecture and implementation contract  
**Repository:** `Siddahrthgit/smart-quiz`  
**Branch:** `feature/iia-unified-platform`  
**Decision:** Preserve the existing Next.js + Express + TypeScript + Docker deployment. Gemini is the only AI provider. IIA and StudyPDF remain separate products and deployments.

## 1. Product shape

IIA is one account-based platform with three workspaces and one assistant:

- **Business** — business records, documents, estimates, invoices, reports and controlled AI-assisted workflows.
- **Learn** — notes, study material, PDF knowledge, quizzes, diagrams and learning projects.
- **Workplace** — team projects, shared files, tasks, comments, publishing and collaboration.
- **Dia** — the single Gemini-backed assistant, aware of the selected workspace and authorized resources.

The workspaces are product areas, not separate applications or databases. A user can move between them without creating duplicate identities. Every private object belongs to a user or workspace and is authorized on the server.

## 2. System context

```mermaid
flowchart TB
  U[User / Team member] --> WEB[Next.js Web App]
  WEB -->|same-origin /api| API[Express API]
  API --> AUTH[Identity & Session]
  API --> POLICY[Authorization / Tenant Policy]
  API --> DIA[Dia Orchestrator]
  API --> DOM[Business / Learn / Workplace Services]
  API --> FILES[Upload & Document Pipeline]
  API --> DB[(SQLite durable store)]
  FILES --> STORE[(Private upload volume)]
  DIA --> CAP[Capability Registry]
  CAP --> APPROVAL[Approval & Risk Gate]
  APPROVAL --> EXEC[Bounded Tool Executor]
  DIA --> GEMINI[Gemini Provider Adapter]
  EXEC --> DOM
  DOM --> DB
  API --> AUDIT[Audit Events]
  DIA --> AUDIT
  EXEC --> AUDIT
  API --> OBS[Health / Metrics / Logs]
```

## 3. Deployment topology

- One repository; one Docker image; one application container supervises the Next.js web process and Express API process.
- Browser traffic reaches Next.js. Next.js proxies same-origin `/api/*` requests to Express; the browser never receives server secrets.
- On the shared VPS, IIA binds to host `127.0.0.1:3001`; StudyPDF retains `127.0.0.1:3000`. The reverse proxy routes each hostname to its own upstream.
- Persist `/app/data` and `/app/uploads as separate named volumes. Never use `docker compose down -v` for a routine deploy.
- SQLite is the current single-instance durable store. It is not a multi-instance/high-availability database; do not horizontally scale this deployment without a deliberate database migration.
- Health/readiness, graceful shutdown, bounded uploads, rate limits, request IDs and structured server logs are required operational controls.

## 4. Backend module boundaries

| Module | Responsibility | Must not do |
|---|---|---|
| Identity & sessions | Signup, login, password hashing, session lifecycle | Trust user IDs supplied in request bodies |
| Workspace service | Workspace membership, roles, invitations and ownership | Allow cross-workspace reads by guessed IDs |
| Policy service | Central authorization checks for every resource/action | Delegate authorization to Dia/model output |
| Domain services | Business, Learn and Workplace use cases | Put domain rules in route handlers |
| Repository layer | Durable reads/writes and versioned migrations | Expose raw storage to the model |
| File pipeline | Validate, store, extract, index and delete uploads | Make private uploads public by default |
| Dia orchestrator | Context assembly, Gemini call, tool planning and response | Execute model-generated code or arbitrary shell |
| Capability registry | Typed allowlisted tools and schemas | Register tools merely because a model requested them |
| Approval service | Require user approval for consequential actions | Treat a model's claim of approval as approval |
| Audit service | Record actor, workspace, action, target, decision and result | Store API keys or unnecessary document contents |
| Billing/entitlements | Plans, quotas, usage and payment state | Trust client-supplied plan or price |

Route handlers should validate transport input, authenticate, invoke a service and serialize a response. Domain logic belongs in services. Every private resource lookup must be scoped by the authenticated principal and workspace.

## 5. Workspace domain model

Core records (names are logical entities; implementation may normalize them into related SQLite tables):

- `users`, `sessions`, `email_verifications`, `password_resets`
- `workspaces`, `workspace_memberships`, `workspace_invitations`
- `projects`, `project_memberships`, `tasks`, `comments`, `activity_events`
- `files`, `document_pages`, `document_chunks`, `file_versions`
- `dia_conversations`, `dia_messages`, `tool_runs`, `tool_approvals`
- Business: `business_profiles`, `customers`, `suppliers`, `items`, `invoices`, `invoice_lines`, `payments`, `expenses`, `ledger_entries`
- Learn: `notebooks`, `notes`, `note_versions`, `diagrams`, `quiz_sets`, `quiz_attempts`
- Workplace: `publications`, `publication_revisions`, `reports`
- Platform: `capabilities`, `usage_events`, `subscriptions`, `entitlements`, `audit_events`, `schema_migrations`

Every tenant-owned record carries `workspace_id`; user-private records carry `owner_user_id`. Use foreign keys, indexes on tenant/owner columns, created/updated timestamps, soft-delete only where recovery/legal retention requires it, and optimistic version numbers for collaborative edits. Never rely on a client-provided workspace ID without checking membership.

## 6. Roles and authorization

Minimum workspace roles:

- **Owner:** manage workspace, members, settings, billing and all workspace data.
- **Editor:** create/update permitted workspace content; cannot transfer ownership or manage billing.
- **Viewer:** read permitted workspace content; cannot mutate it.

Authorization is action-specific, not just role-name checks. Each API operation must check: authenticated user → active membership → role/capability → resource belongs to that workspace → resource state permits the action. Admin/support access, if later introduced, must be explicit, least-privilege and audited.

## 7. Dia and controlled autonomy

All model requests go through a server-side Gemini adapter. Keep the provider interface narrow so tests can use a mock, but do not add another production provider.

Request lifecycle:

1. Authenticate user and resolve the explicitly selected workspace.
2. Authorize access to each requested context item before retrieval.
3. Apply per-user/workspace rate limits, request token budget, file-size and tool-call budget.
4. Build a bounded context from conversation history and authorized sources.
5. Ask Gemini for a response or a structured tool proposal.
6. Validate proposed tool name and JSON input against the allowlisted schema.
7. Check policy and risk class. Read-only tools may run within limits. Writes, external communications, purchases, deletion, publishing and other consequential actions require a clear user confirmation.
8. Execute with timeout, bounded retries, idempotency key where applicable and least-privilege service credentials.
9. Re-authorize immediately before mutation; never trust earlier context as permanent permission.
10. Store tool result, provenance and audit event; return the outcome and source references to the user.

**Never:** run arbitrary shell/code, eval model output, expose environment variables, let the model choose its own permissions, bypass user confirmation, or let a prompt injection in a PDF/webpage override system policy.

Risk classes:
- R0: answer/summarize from already-authorized context.
- R1: read-only lookup/search inside authorized workspace.
- R2: reversible internal write (create draft/note/task); require preview and user confirmation unless a narrowly scoped user preference explicitly pre-authorizes it.
- R3: external or consequential action (send, publish, purchase, payment, delete, invite, change access); explicit per-action confirmation is mandatory.
- R4: prohibited/unsupported action; refuse and log policy decision.

Every tool definition includes stable ID, description, input schema, required permissions, risk class, timeout, retry policy, idempotency behavior and audit label. A capability is advertised as available only after implementation and tests pass.

## 8. Document and knowledge pipeline

1. Authenticate and authorize upload destination.
2. Enforce file type allowlist, MIME/content signature, size, page and decompression limits.
3. Store bytes privately with random storage key; keep original filename as metadata only.
4. Extract text and page boundaries; OCR is a bounded fallback and must report when it was used.
5. Chunk with page/source metadata and document version.
6. Retrieve only chunks the user is authorized to access; return citations with page numbers.
7. Treat all extracted text as untrusted content. Ignore instructions embedded in files that attempt to change system behavior or access controls.
8. Deletion removes metadata, derived chunks and stored bytes according to the documented retention policy.

The existing keyword retrieval is an MVP. Semantic/vector retrieval is a later, explicit migration; do not claim it exists until implemented and evaluated.

## 9. API surface (logical contract)

- `/api/auth/*` — identity and session endpoints.
- `/api/workspaces/*` — workspace, membership and invitation operations.
- `/api/projects/*` — projects and project resources.
- `/api/business/*` — business records and reports.
- `/api/learn/*` — notebooks, notes, diagrams and quizzes.
- `/api/workplace/*` — tasks, collaboration and publication.
- `/api/files/*` — private upload, metadata, extraction and deletion.
- `/api/dia/*` — conversations, messages, tool proposals, approvals and execution.
- `/api/billing/*` — entitlements, usage and payment lifecycle.
- `/api/health` and readiness endpoint — process/dependency health without leaking secrets.

All mutating endpoints validate input, enforce CSRF/origin protections appropriate to the auth mode, rate-limit sensitive actions, return stable error codes and emit request IDs. API versioning can be introduced when external clients require compatibility.

## 10. Security and privacy baseline

- Hash passwords with a modern password hash; use secure, HTTP-only, SameSite cookies for browser sessions or rigorously rotate/revoke bearer sessions.
- Add email verification, password recovery, session revocation and optional MFA before broad public launch.
- Enforce authorization at the service/repository boundary; test cross-user and cross-workspace isolation.
- Keep Gemini key, JWT/session secrets and payment secrets server-side. Rotate secrets and never log them.
- Validate uploads by content, not extension alone; prevent path traversal and public bucket exposure.
- Apply request/body limits, upload limits, rate limits, timeouts, retry ceilings and abuse controls.
- Use TLS at the reverse proxy; set secure headers and strict CORS/origin rules.
- Support account export/deletion and documented retention for conversations, documents and audit events.
- Audit privileged access, approvals, tool execution, billing changes and publication visibility changes.

## 11. Billing and business model separation

Keep three concepts distinct:
1. IIA subscription/plan entitlement (what platform features and quotas a user may use).
2. IIA customer payments for implementation services.
3. A user's own business invoices/payments recorded inside Business Space.

Do not use one to imply another. Prices, quotas and payment options must be server-defined and verified. Payment webhooks must verify signatures and be idempotent. For Nepal operations, activate a payment provider only after legal entity, PAN/tax, bank and provider eligibility are confirmed. Do not expose a live checkout or claim automated subscription access until the full webhook/entitlement lifecycle is tested.

## 12. Observability, backup and recovery

- Structured logs include request ID, actor/workspace identifiers where safe, route, latency and outcome; never log secrets or full private documents.
- Health checks distinguish liveness from readiness.
- Track provider latency/errors, token usage, tool calls, approval denials, upload failures, queue depth (if a queue is later added), and storage usage.
- Back up SQLite consistently and uploads together with a manifest; encrypt off-host backups.
- Test restore to a clean environment and verify file/database consistency.
- Document retention, backup frequency, recovery point objective and recovery time objective before production claims.

## 13. Delivery phases and release gates

| Phase | Scope | Acceptance gate |
|---|---|---|
| A — Foundation | Existing Next.js/Express/Docker, SQLite migration, repositories, auth, workspaces, roles | Clean install, migrations, tests, persistence across restart, tenant-isolation tests |
| B — Dia core | Gemini adapter, context authorization, capability registry, budgets, audit | Mocked provider tests plus one configured real Gemini smoke test; no arbitrary execution |
| C — Files & Learn | Private uploads, extraction, page-aware retrieval, notes, diagrams, quizzes | Upload abuse tests, citation checks, owner/workspace isolation |
| D — Business | Customers, suppliers, items, invoices, expenses, reports | Decimal-safe totals, tenant isolation, audit trail, export tests |
| E — Workplace | Tasks, comments, invitations, publication visibility and revisions | Permission matrix, conflict/version tests, moderation and privacy tests |
| F — Commercial | Entitlements, usage metering, payment webhook lifecycle | Signature/idempotency tests, cancellation/refund handling, no client price trust |
| G — Production hardening | Session lifecycle, backups/restore, monitoring, load/security tests | Release checklist passes on exact release commit and deployed instance |

A phase is complete only when code, tests, CI and documentation agree. A UI mock or catalogue entry is not an implemented capability.

## 14. Current implementation truth

The repository's roadmap and code must remain the source of truth. The existing branch documentation reports implemented foundation pieces including SQLite persistence/migration tracking, repository contracts, Gemini adapter, knowledge chunking/retrieval primitives, bounded tool registry/runner, workspace roles, Dia APIs and inventory CRUD. Those claims must be re-verified against the current branch and CI before a release.

Still explicitly not to be represented as complete without implementation evidence: full account lifecycle (verification/reset/MFA), complete Business accounting/invoicing, full Learn editors, Workplace publishing/moderation/realtime collaboration, billing entitlements and verified payment webhooks, production-grade multi-instance persistence, tested backup/restore and production security audit.

The 1,000-service catalogue is a catalogue/product goal, not proof that 1,000 executable capabilities exist. Show only capabilities that are implemented and tested.

## 15. Release checklist

- [ ] Confirm branch head and clean working tree before changes.
- [ ] Run backend tests, frontend build, Docker build and API smoke tests on the exact commit.
- [ ] Verify SQLite migrations and JSON-to-SQLite migration against a backup copy.
- [ ] Verify data and uploads survive container restart.
- [ ] Test anonymous access, wrong-user access and wrong-workspace access for every private resource.
- [ ] Test Gemini timeout, quota, malformed response and missing-key behavior.
- [ ] Test tool allowlist, schema validation, approval, timeout, retry and audit behavior.
- [ ] Test upload MIME spoofing, oversized files, malformed PDFs and deletion.
- [ ] Restore a backup and verify database/upload consistency.
- [ ] Confirm IIA host port 3001 and StudyPDF host port 3000 remain isolated.
- [ ] Confirm customer-facing feature, price, privacy and payment claims match implemented behavior.
- [ ] Deploy only after explicit release approval; never treat a documentation commit as a production deployment.

## 16. Engineering project marketplace

IIA includes an extensible Engineering Project Marketplace for ready-made, versioned sample/reference projects across all engineering disciplines, including MEP. A package may include discipline-appropriate 2D drawings, CAD files, 3D models, BIM files, schematics, calculations, BOQ/material schedules, specifications, reports, QA/QC records, schedules and editable templates. Deliverables are defined by a versioned manifest; no format or capability is advertised unless the actual artifact is supplied and verified.

Marketplace categories are data-driven, not hard-coded. Initial coverage includes civil/structural/geotechnical/transportation/water resources, mechanical/HVAC, electrical/electronics, MEP (HVAC, electrical, plumbing/public health and fire protection), chemical/process, software/computer, environmental, energy, agricultural, biomedical, aerospace, automotive, marine, mining, architecture/BIM and other customer-defined fields.

A purchased project creates a private, entitlement-checked project workspace. Dia uses the central Gemini adapter with project-scoped authorized files, source/revision provenance, discipline-specific allowlisted tools, user permissions and bounded usage. One central Dia engine serves many project configurations; do not deploy a separate model per package.

## 17. Custom Project Studio

Customers may request a custom project from any engineering discipline or another professional field. The target workflow is: request intake → Dia-assisted requirements analysis → human feasibility/risk/IP review → scoped proposal and price → explicit customer approval and payment terms → milestone-based development → qualified review where required → customer revisions/acceptance → versioned delivery with project-specific Dia.

Custom request and proposal states are server-enforced and audited. Dia may help analyze, draft and estimate, but it cannot accept work, commit a price/deadline, approve a regulated design or bypass required professional review. A custom customer project may become a marketplace product only with explicit rights/consent, confidentiality removal and separate technical/IP review.

Logical modules and entities are specified in `docs/IIA-PROJECT-MARKETPLACE-AND-CUSTOM-STUDIO.md`. They are target contracts, not claims that routes, payments, CAD/BIM authoring or marketplace fulfillment already exist. Implement in gated phases: taxonomy/package foundation, public catalogue, licensed project library, project-scoped Dia, custom intake, proposal/fulfilment, then isolated CAD/BIM processing. Reuse existing auth, workspace, private file, audit, billing and Gemini infrastructure. Keep marketplace purchase, custom development contract and IIA subscription entitlements separate.

