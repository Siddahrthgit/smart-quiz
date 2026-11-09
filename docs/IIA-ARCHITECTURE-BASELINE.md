# IIA Architecture Baseline and Completion Gates

**Audit date:** 2026-11-09  
**Audited ref:** `main` at `7d9fde3ec3daa9e250696293439f19ddf5ce7ef5`  
**Purpose:** Record what is actually present, separate implemented work from planned work, and define verifiable release gates. This is an evidence-based baseline, not a production certification.

## Executive status

IIA is an active Next.js + Express/TypeScript application with a Docker deployment path, Gemini-backed assistant routes, authentication, PDF processing, spreadsheet persistence, business/learning/workplace surfaces, a capability catalogue, and payment-checkout scaffolding.

**IIA is not yet a fully integrated production-ready autonomous engineering platform.** The main release blockers are transactional multi-user persistence, a single shared Gemini runtime, a tested and policy-enforced capability execution layer, complete product workflows, verified payment entitlements, and end-to-end operational acceptance.

Keep the existing modular monolith and current VPS/Docker topology. Do not introduce microservices or replace working infrastructure without measured need. Gemini remains the only model provider.

## Verified baseline on main

| Area | Evidence in repository | Current assessment |
|---|---|---|
| Web application | `apps/web/app/*`, Next.js package | Implemented application surfaces; each workflow still needs end-to-end verification |
| API | `apps/server/src/server.ts`, Express routes/controllers | Implemented API foundation |
| Authentication | auth controller and JWT middleware | Basic signup/login/JWT; production session lifecycle and abuse controls need more work |
| Persistence | `apps/server/src/data/store.ts` | JSON snapshot file with atomic temp-file rename; not transactional or safe for concurrent multi-process writes |
| Uploads/PDF | upload controller, PDF processing and Docker uploads volume | Selectable text and bounded OCR foundation; semantic retrieval and comprehensive file security tests remain |
| Gemini | separate direct calls in `chat.controller.ts` and `dia.routes.ts` | Gemini-only, but duplicated provider logic exists on main |
| Capability catalogue | `capabilities/registry.ts` and tests | 11 registered; 1 implemented, 10 planned; catalogue is not an execution-complete 1,000-tool system |
| Capability execution | PR #58, not main | Proposed allowlisted executor; not integrated or verified on main |
| Business | `apps/web/app/business/*`, checkout route | Review/spreadsheet foundations and checkout scaffolding; complete business suite not present |
| Learn | `apps/web/app/learn/page.tsx` and quiz flows | UI and quiz foundations; complete learning workspace requires workflow verification |
| Services catalogue | `apps/web/app/services/page.tsx` | Generated listings are explicitly labelled Coming soon; do not market them as live tools |
| Engineering projects/drawings | business workspace copy and engineering-agent PR #68 | CAD/drawing/civil design workflows are not verified as working on main |
| Payments | `/api/business/checkout` in server | Checkout session creation exists; webhook signature verification, entitlement grant/revoke and refund lifecycle require verification |
| Deployment | Dockerfile, Compose, deployment workflows, deployment README | Single-container web/API deployment; persistent named volumes; host proxy/VPS state must be checked separately |
| Security/operations | JWT startup guard, rate limits, headers, audit/monitoring workflows | Useful baseline; no security audit or full disaster-recovery proof |

## Critical findings

### P0 — Do before broad public launch

1. **Unify Gemini access.** Main has separate provider request implementations in chat and Dia. Adopt one server-only Gemini service with bounded timeouts/retries, model allowlist, consistent error mapping, redacted logs, request budgets and mock-based tests. No other model provider.
2. **Replace JSON snapshot persistence before multi-user scale.** The current store writes a complete JSON snapshot. Atomic rename protects against partial-file replacement, but it does not provide transactions, uniqueness constraints, multi-process coordination, migrations or safe concurrent updates. Introduce a repository interface and SQLite for the current single-instance VPS; retain a documented migration path to PostgreSQL if/when multi-instance operation is required. Back up and migrate existing JSON data with a tested rollback.
3. **Make authorization tenant-safe.** Define account, workspace, membership and role contracts. Enforce ownership and tenant scope in every server-side read/write/download/export/search/AI action. Add negative cross-user and cross-tenant tests.
4. **Use one capability contract and executor.** Capability discovery must never imply availability. Every executable capability needs a typed input/output schema, permission declaration, risk class, timeout, budget, audit event, handler, tests and a truthful lifecycle state. Side effects require explicit human approval.
5. **Finish payment lifecycle.** Verify provider webhook signatures server-side, make webhook handling idempotent, map verified events to entitlements, support expiry/cancellation/refunds, and never grant access from a browser success redirect alone.

### P1 — Complete product workflows

- **Dia:** shared Gemini service, durable conversation/run state, workspace-aware context, explicit memory controls, capability discovery, bounded planning/execution, human approval gates, resumability and evidence-based completion receipts.
- **Business:** tenant-scoped documents, spreadsheet operations, proposals/reports, customer/supplier records, invoices and inventory only when each is backed by a real API, permissions, persistence, tests and UI.
- **Learn:** private notebooks/notes, PDF library, grounded Q&A, quiz/revision, progress persistence and export/sharing permissions.
- **Projects:** engineering sample library with versioned project metadata, drawing/document deliverables and QA records; custom project intake and scoped generation; file preview/download; human review for engineering decisions. MEP/CAD/BIM generation must be marked planned until real deliverables and validation exist.
- **Catalogue:** derive public availability from the capability registry. Do not fabricate 1,000 working tools by combining labels/actions. Planned entries must remain clearly planned.

### P2 — Production assurance

- Request IDs, structured redacted logs, readiness/dependency checks, graceful shutdown and resource limits.
- Upload malware scanning where available, parser isolation, strict size/page limits, private storage and authorization on every file operation.
- Lockfile-based CI, backend tests, frontend lint/typecheck/build, Docker build and API smoke tests.
- Backup/restore drill for database and uploaded files; retention/deletion verification.
- Security tests for auth abuse, rate limits, prompt injection, tenant isolation, payment webhooks and capability policy bypass.
- Deployment verification against the actual VPS, reverse proxy, volumes, secrets and live health endpoints before claiming release.

## Pull request integration decision

- **PR #58 — Build IIA capability execution engine:** open draft, based on an older main commit; proposes a shared Gemini service and allowlisted capability executor. It is not safe to merge blindly.
- **PR #68 — Controlled engineering agent:** open draft, based on an older main commit; it also adds `apps/server/src/services/gemini.service.ts` and edits the same CI workflow as PR #58. The two PRs define different Gemini service contracts and therefore conflict at the shared-service boundary. PR #68 also changes the homepage and its CI smoke-test expectation.
- Both PRs currently report non-mergeable. Rebase and reconcile their shared Gemini service and CI changes on current main, then run the full CI suite. Do not merge either solely to close the PR.

## Target architecture (keep a modular monolith)

```
Next.js UI (Business | Learn | Projects | Workplace)
                  |
         same-origin API boundary
                  |
Express API + AuthN/AuthZ + Workspace/Tenant Policy
                  |
      IIA Orchestrator / Run State
          |       |        |
     Context   Capability  Approval
      Builder   Registry    Gates
          |       |
          +--- Policy-enforced Tool Gateway
                  |
       Domain Services (Business/Learn/Projects)
                  |
     Repositories + SQLite + File Storage
                  |
      Gemini Provider Adapter (only model)
                  |
       Audit / Evidence / Metrics / Evals
```

Logical boundaries do not require separate deployable services. Keep the current single Docker deployment until load, isolation or operational evidence justifies separation.

## Definition of complete

Do not mark the architecture complete until all of the following have evidence:

- [ ] Clean checkout installs deterministically from the committed lockfile.
- [ ] Backend tests, frontend typecheck/lint/build, Docker build and smoke tests pass.
- [ ] Production starts only with strong secrets and validated configuration.
- [ ] Health/readiness accurately report application and required dependency status.
- [ ] Existing JSON data is migrated to transactional persistence with integrity checks and rollback.
- [ ] Concurrent writes, uniqueness, backup and restore are tested.
- [ ] Auth, workspace membership and tenant isolation pass positive and negative tests.
- [ ] All AI routes use one Gemini adapter; no duplicate direct provider clients remain.
- [ ] Dia supports bounded, resumable, auditable runs and policy-gated capability execution.
- [ ] Every live capability has a tested handler, schema, permission policy and truthful status.
- [ ] Business, Learn and Projects core user journeys pass end-to-end acceptance tests.
- [ ] Engineering sample and custom project flows produce validated, versioned deliverables; professional review boundaries are explicit.
- [ ] Payment webhook verification, idempotency, entitlement lifecycle and refunds are tested.
- [ ] Upload, privacy, deletion, audit, rate-limit and abuse controls pass tests.
- [ ] VPS deployment, reverse proxy, persistent volumes and live smoke checks are verified.
- [ ] Recovery drill and operational runbook are completed.

## Immediate implementation sequence

1. Rebase PR #58 and PR #68 onto current main and consolidate the Gemini service into one contract; resolve the duplicate CI edits.
2. Land the provider service and capability executor with tests; keep all unimplemented handlers marked planned.
3. Design and implement the JSON-to-SQLite repository migration with backup/rollback and concurrency tests.
4. Complete workspace authorization and payment entitlement lifecycle.
5. Deliver Business, Learn and Projects verticals incrementally with acceptance tests.
6. Run production deployment and recovery verification.

**External dependencies:** live VPS access, production environment secrets, Gemini API credentials/quota, payment provider credentials/webhook configuration, and actual user acceptance cannot be verified from repository source alone.
