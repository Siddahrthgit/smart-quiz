# IIA Architecture Baseline and Completion Gates

> **Historical snapshot:** This baseline records the 2026-11-11 state. For the current 2026-11-19 implementation and remaining blockers, use [`IIA-ARCHITECTURE-COMPLETE-MAP.md`](./IIA-ARCHITECTURE-COMPLETE-MAP.md). The baseline table below should not be read as the current branch state.

**Audit date:** 2026-11-11  
**Audited ref:** `main` at `222340caa5c1a7bbb0f9f39a104d0d866cb95655`  
**Purpose:** Record what is actually present, separate implemented work from planned work, and define verifiable release gates. This is an evidence-based baseline, not a production certification.

## Executive status

IIA is an active Next.js + Express/TypeScript application with a Docker deployment path, Gemini-backed assistant routes, authentication, PDF processing, spreadsheet persistence, business/learning/workplace surfaces, a capability catalogue, and payment-checkout scaffolding.

**IIA is not yet a fully integrated production-ready autonomous engineering platform.** The main release blockers are transactional multi-user persistence, tenant-safe authorization, completion of the limited capability executor into a policy-enforced orchestrator, complete product workflows, the full payment lifecycle, and end-to-end operational acceptance.

Keep the existing modular monolith and current VPS/Docker topology. Do not introduce microservices or replace working infrastructure without measured need. Gemini remains the only model provider.

## Verified baseline on main

| Area | Evidence in repository | Current assessment |
|---|---|---|
| Web application | `apps/web/app/*`, Next.js package | Implemented application surfaces; each workflow still needs end-to-end verification |
| API | `apps/server/src/server.ts`, Express routes/controllers | Implemented API foundation |
| Authentication | auth controller and JWT middleware | Basic signup/login/JWT; production session lifecycle and abuse controls need more work |
| Persistence | `apps/server/src/data/store.ts` | JSON snapshot file with atomic temp-file rename; not transactional or safe for concurrent multi-process writes |
| Uploads/PDF | upload controller, PDF processing and Docker uploads volume | Selectable text and bounded OCR foundation; semantic retrieval and comprehensive file security tests remain |
| Gemini | `apps/server/src/services/gemini.service.ts`; chat controller and Dia route call the shared service | One shared Gemini HTTP adapter with bounded timeouts, fallback models, redacted logs, and mocked tests; prompt/runtime contracts and usage budgets still need consolidation and evaluation |
| Capability catalogue | `capabilities/registry.ts` and tests | 11 registered; 1 implemented, 10 planned; catalogue is not an execution-complete 1,000-tool system |
| Capability execution | `capabilities/executor.ts`, `capability-execution.routes.ts`, executor tests | Integrated allowlisted executor; only `IIA-0001` has a handler, while 10 of 11 registered capabilities remain planned; not a general-purpose autonomous agent |
| Business | `apps/web/app/business/*`, checkout route | Review/spreadsheet foundations and checkout scaffolding; complete business suite not present |
| Learn | `apps/web/app/learn/page.tsx` and quiz flows | UI and quiz foundations; complete learning workspace requires workflow verification |
| Services catalogue | `apps/web/app/services/page.tsx` | Generated listings are explicitly labelled Coming soon; do not market them as live tools |
| Engineering projects/drawings | business workspace copy and engineering-agent PR #68 | CAD/drawing/civil design workflows are not verified as working on main |
| Payments | `/api/payments/khalti/*`, `payments.store.ts`, `/api/business/checkout` | Khalti lookup verification and idempotent 30-day Pro entitlement exist on a JSON ledger; no transactional ledger or complete refund/reconciliation lifecycle. Stripe Pro checkout has no webhook-based entitlement fulfilment and must remain disabled until that exists |
| Deployment | Dockerfile, Compose, deployment workflows, deployment README | Single-container web/API deployment; persistent named volumes; host proxy/VPS state must be checked separately |
| Security/operations | JWT startup guard, rate limits, headers, audit/monitoring workflows | Useful baseline; no security audit or full disaster-recovery proof |

## Critical findings

### P0 — Do before broad public launch

1. **Harden the shared Gemini runtime.** Main now has one server-only Gemini HTTP adapter used by chat and Dia, with bounded timeouts, fallback models, consistent errors, redacted logs and mocked tests. Still add explicit per-user/request budgets, cost/usage telemetry, model allowlists, and end-to-end evaluation. Keep Gemini as the only model provider.
2. **Replace JSON snapshot persistence before multi-user scale.** The current store writes a complete JSON snapshot. Atomic rename protects against partial-file replacement, but it does not provide transactions, uniqueness constraints, multi-process coordination, migrations or safe concurrent updates. Introduce a repository interface and SQLite for the current single-instance VPS; retain a documented migration path to PostgreSQL if/when multi-instance operation is required. Back up and migrate existing JSON data with a tested rollback.
3. **Make authorization tenant-safe.** Define account, workspace, membership and role contracts. Enforce ownership and tenant scope in every server-side read/write/download/export/search/AI action. Add negative cross-user and cross-tenant tests.
4. **Complete the capability contract and executor.** The allowlisted executor is now integrated, but it currently handles only general AI conversation (`IIA-0001`). Capability discovery must never imply availability. Before adding handlers, define typed input/output schemas, permission declarations, risk classes, timeouts, budgets, audit events, acceptance tests and truthful lifecycle states. Side effects require explicit human approval.
5. **Finish payment lifecycle.** Khalti currently uses server-side lookup verification and idempotent 30-day entitlement fulfilment, but stores orders and entitlements in a JSON ledger. Add durable transactional storage, reconciliation, refunds, expiry/cancellation handling and operational alerts. All Stripe checkout must remain disabled until signed webhook verification, idempotent event handling, refunds/reconciliation and verified service/entitlement fulfilment are implemented; never grant access from a browser success redirect alone.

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

The previous baseline's statement that the capability executor was not in main is now stale. Current main contains the shared Gemini HTTP adapter, an allowlisted capability executor, the capability execution route, and executor tests. Only `IIA-0001` has an executable handler; the remaining 10 registered capabilities are planned. The controlled engineering-agent proposal is not evidence of a working engineering agent: CAD/BIM, drawing generation, and civil engineering workflows remain unverified until real handlers, deliverables, and acceptance tests exist.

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

1. Complete backend/API acceptance tests for the existing Gemini adapter, public Dia route, capability executor, and payment edge cases; keep all unimplemented handlers marked planned.
2. Design and implement JSON-to-SQLite migration with backup/rollback, integrity checks, and concurrency tests.
3. Define and enforce workspace membership, ownership, and tenant authorization across every file and AI operation.
4. Complete payment persistence, reconciliation, expiry/cancellation/refund handling, and verified subscription fulfilment.
5. Deliver Business, Learn, and Projects workflows incrementally with real outputs and end-to-end acceptance tests.
6. Verify CI, VPS deployment, backups, restore, monitoring, and production smoke tests.

**External dependencies:** live VPS access, production environment secrets, Gemini API credentials/quota, payment provider credentials/webhook configuration, and actual user acceptance cannot be verified from repository source alone.
