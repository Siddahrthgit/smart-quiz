# IIA Architecture Baseline and Completion Gates

**Audit date:** 2026-11-11  
**Audited ref:** `main` at `222340caa5c1a7bbb0f9f39a104d0d866cb95655`  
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
| Persistence | `apps/server/src/data/store.ts`, `apps/server/src/data/payments.store.ts` | Two JSON snapshot ledgers (`store.json` and `payments.json`) with atomic rename; still no transactions or coordinated concurrent writes. PR #80 adds a combined SQLite importer, but runtime still uses JSON. |
| Uploads/PDF | upload controller, PDF processing and Docker uploads volume | Selectable text and bounded OCR foundation; semantic retrieval and comprehensive file security tests remain |
| Gemini | `apps/server/src/services/gemini.service.ts`, chat, Dia and quiz controllers | Chat, Dia and PDF quiz generation use one shared Gemini HTTP adapter. Remaining work: explicit model allowlist, usage budgets, provider observability and evaluation coverage. |
| Capability catalogue | `capabilities/registry.ts` and tests | 11 registered; 1 implemented, 10 planned; catalogue is not an execution-complete 1,000-tool system |
| Capability execution | `capabilities/registry.ts`, `capabilities/executor.ts`, `/api/capabilities` | PR #75 is merged. 11 entries are registered; only `IIA-0001` is executable and the rest remain planned. |
| Business | `apps/web/app/business/*`, checkout route | Review/spreadsheet foundations and checkout scaffolding; complete business suite not present |
| Learn | `apps/web/app/learn/page.tsx` and quiz flows | UI and quiz foundations; complete learning workspace requires workflow verification |
| Services catalogue | `apps/web/app/services/page.tsx` | Generated listings are explicitly labelled Coming soon; do not market them as live tools |
| Engineering projects/drawings | business workspace copy and engineering-agent PR #68 | CAD/drawing/civil design workflows are not verified as working on main |
| Payments | `/api/payments/khalti/*`, `/api/business/checkout`, `data/payments.store.ts` | Khalti uses server-side provider lookup and a JSON-backed idempotent entitlement flow. Stripe checkout is account-bound but has no verified webhook fulfillment/entitlement lifecycle. Both ledgers still need transactional persistence. |
| Deployment | Dockerfile, Compose, deployment workflows, deployment README | Single-container web/API deployment; persistent named volumes; host proxy/VPS state must be checked separately |
| Security/operations | JWT startup guard, rate limits, headers, audit/monitoring workflows | Useful baseline; no security audit or full disaster-recovery proof |

## Critical findings

### P0 — Do before broad public launch

1. **Harden the shared Gemini adapter.** Chat, Dia and quiz generation now call `gemini.service.ts`; keep this as the only model HTTP client. Add a server-side model allowlist, usage/cost budgets, structured metrics and regression evaluations. No other model provider.
2. **Replace JSON snapshot persistence before multi-user scale.** The application currently has separate `store.json` and `payments.json` snapshots. PR #80 adds a versioned, hash-checked SQLite importer for both ledgers, workspace relationships and entitlement/order records, with pre-migration backups and integrity checks. It is not yet merged, and the application runtime still reads/writes JSON. Next: pass CI, add the repository interface, cut runtime reads/writes over safely, and test concurrent writes, rollback and restore before production migration.
3. **Make authorization tenant-safe.** Define account, workspace, membership and role contracts. Enforce ownership and tenant scope in every server-side read/write/download/export/search/AI action. Add negative cross-user and cross-tenant tests.
4. **Extend the controlled capability executor safely.** PR #75 added an allowlisted executor, but only one capability is executable. Every additional handler needs typed input/output schemas, permission declaration, risk class, timeout, budget, audit event, tests and truthful lifecycle state. Side effects require explicit human approval.
5. **Finish payment lifecycle.** Verify provider webhook signatures server-side, make webhook handling idempotent, map verified events to entitlements, support expiry/cancellation/refunds, and never grant access from a browser success redirect alone.

### P1 — Complete product workflows

- **Dia:** shared Gemini service is in place; durable conversation/run state, workspace-aware context, explicit memory controls, capability discovery, bounded execution, human approval gates, resumability and evidence-based completion receipts remain incomplete.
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

- **PR #75 — shared Gemini service and controlled capability executor:** merged into main.
- **PR #78 — route PDF quiz generation through the shared Gemini client:** merged into main.
- **PR #58 — earlier capability executor proposal:** closed without merge; superseded by PR #75.
- **PR #68 — controlled engineering agent:** still open on an older branch and non-mergeable. Review its engineering-specific work independently; do not merge its older provider/CI changes blindly.
- **PR #80 — transactional SQLite migration foundation:** open. Its original migration importer was expanded to include the separate payment ledger, workspace relationships, source hashes and repeat-safe verification. Latest CI is still pending; no production migration or runtime cutover has occurred.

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

1. Complete CI and review for PR #80; fix any migration failures before merge.
2. Define repository interfaces and cut the runtime off the two JSON ledgers only after compatibility and rollback tests pass.
3. Add cross-user/workspace authorization tests and complete tenant-safe data access.
4. Implement Stripe webhook verification and a unified durable payment/entitlement lifecycle; retain Khalti verification tests.
5. Deliver Business, Learn and Projects workflows incrementally, starting with one validated engineering sample/custom-project flow.
6. Verify production deployment, backup/restore and operational recovery against the actual VPS.

**External dependencies:** live VPS access, production environment secrets, Gemini API credentials/quota, payment provider credentials/webhook configuration, and actual user acceptance cannot be verified from repository source alone.
