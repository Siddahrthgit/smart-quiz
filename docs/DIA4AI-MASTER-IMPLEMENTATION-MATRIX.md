# Dia4AI Master Implementation Matrix

**Audit date:** 2026-12-07  
**Repository:** `Siddahrthgit/smart-quiz`  
**Audited ref:** `main` at `cb5dc5929d57ca8fe5ad471a8cf3a538aa402e15`  
**Purpose:** One evidence-based tracker connecting the Dia4AI product vision to current code, APIs, persistence, tests, release gates and remaining work.

> This is a source-level GitHub inspection, not a local test run, security certification, or live VPS inspection. Statuses below distinguish what code exists from what has passed acceptance tests and what is actually deployed.

## 1. Product contract

Dia4AI is one connected ecosystem with exactly two primary customer pathways:

1. **Explore Our Collection** — find and use verified ready-made products and resources.
2. **Have an Idea? Build It** — describe a goal, receive a scoped plan/quote, and build an approved custom solution.

Dia is integrated throughout both pathways, not a third primary pathway. Keep the current Next.js + Express/TypeScript modular monolith, Gemini-only model policy, SQLite single-instance foundation, existing APIs and Docker/VPS topology. Do not introduce microservices or rewrite working foundations without measured evidence.

## 2. Status vocabulary

| Status | Meaning | What it does not mean |
|---|---|---|
| Present | Source code or a route exists on the audited ref | It works end to end |
| Implemented | A bounded handler or workflow exists | Acceptance verified or safe to sell |
| Verified | Required acceptance suite passed against the real execution path | Production deployed |
| Planned | Registry or roadmap entry only; not executable | Available to customers |
| Blocked | A known dependency or release gate prevents release | Permanently impossible |
| Not verified | Evidence is missing or cannot be established from source | A confirmed failure |
| Deployed | Live environment and public behavior independently checked | A green CI run alone |

Never promote an item from Implemented to Verified without its acceptance evidence. Never claim Deployed from repository source alone.

## 3. Current repository snapshot

| Item | Finding |
|---|---|
| Default branch | `main` |
| Latest recorded main commit | `cb5dc5929d57ca8fe5ad471a8cf3a538aa402e15` |
| Latest main commit message | Merge PR #140 — Build Dia4AI global competitive platform foundation |
| Capability registry source count | 20 entries: 10 Implemented, 10 Planned, 0 Verified |
| Important documentation discrepancy | `docs/IIA-ARCHITECTURE-COMPLETE-MAP.md` still says 15 entries / 5 Implemented / 10 Planned. The current registry source contains 20 / 10 / 10. Update the architecture map and any derived status displays from the registry, not stale prose. |
| Main-commit CI evidence returned by GitHub | CI run #2157 succeeded; newer CI run #2212 was cancelled. Do not describe the newest CI run as green. |
| Other main-commit checks returned | Dependency security audit run #499 succeeded; Gemini engineering review runs #596 and #631 succeeded. |
| Open PR count in the current GitHub search snapshot | 14 |
| Production deployment | Not verified in this audit |
| Live Gemini credentials/quota | Not verified in this audit |
| Live payment-provider round trips | Not verified in this audit |

## 4. System-by-system implementation matrix

| DIA4AI system | Current code / repository locations | Current evidence-based status | Main gap / next action |
|---|---|---|---|
| Public website and two pathways | `apps/web/app/page.tsx`; `apps/web/app/shop`; `apps/web/app/build` (verify route presence before release); PR #138 | Homepage source contains Explore Our Collection and Have an Idea? Build It | Reconcile visual direction and navigation across homepage, Shop, Build and workspace; browser/mobile acceptance test |
| Dia chat / assistant | `apps/server/src/routes/dia.routes.ts`; `apps/server/src/services/gemini.service.ts`; shared assistant routes; web Dia surfaces | Gemini-backed conversation path exists | Verify live model access, auth/guest limits, context handling, error states, latency and quality; retain Gemini-only policy |
| Gemini provider layer | `apps/server/src/services/gemini.service.ts` | Shared server-side Gemini HTTP adapter, bounded retries/timeouts, error normalization and grounding-source extraction | Validate production key, model access, quota and Search grounding; add explicit per-user/token/cost budgets and evaluation fixtures |
| Intent and capability matching | `apps/server/src/capabilities/dia-planner.ts` | Deterministic keyword matching against registered capabilities | It is not a general Gemini planning engine; improve intent evaluation and ensure planned matches are never executed |
| Capability registry / IIA World | `apps/server/src/capabilities/registry.ts`; `apps/server/src/routes/capabilities.routes.ts`; `apps/web/app/services/page.tsx` | Registry-backed catalogue; 20 source entries, 10 Implemented, 10 Planned, 0 Verified | Update stale docs; enrich examples, limits, risk/approval notes; only promote after acceptance tests |
| Capability execution | `apps/server/src/capabilities/executor.ts`; `apps/server/src/routes/capability-execution.routes.ts` | Ten explicit Gemini-backed handlers are present in source | Most outputs are text/Markdown drafts; test every handler, auth, entitlement, schema, rate limit and output truthfulness |
| Projects and workspace context | `apps/server/src/routes/projects.routes.ts`; `apps/server/src/data/architecture.runtime.ts` | Authenticated project, context, job, artifact and approval routes exist; workspace membership is checked in runtime functions | Full UI journey, cross-user/workspace negative tests, editing/versioning, file lifecycle and end-to-end acceptance |
| Durable jobs and workers | `apps/server/src/data/architecture.runtime.ts`; `apps/server/src/jobs/iia.worker.ts` | SQLite jobs, claims, leases, retry/failure, approvals, audit/usage events and verified-artifact completion are implemented | Worker is sequential and dispatches explicit capability IDs; generic per-step workflow interpreter, richer progress, cancellation and restart/resume acceptance remain |
| Artifacts and downloads | `apps/server/src/data/architecture.runtime.ts`; `apps/server/src/routes/projects.routes.ts`; uploads volume | SHA-256/size metadata, verification, workspace/job binding and path/symlink checks exist | Verify real formats, previews, retention/deletion, MIME validation, malware/parser isolation and cross-tenant download denial |
| Knowledge / PDF / research | upload/PDF processing routes and Gemini grounding in `gemini.service.ts`; IIA-0016 | Source-material evidence analysis handler exists; Gemini Search grounding is represented in the shared service | PDF page-aware retrieval/citations and complete file-to-answer acceptance need verification; distinguish user-provided-source analysis from live web research |
| Engineering workflows | IIA-0013/0014/0015; `executor.ts`; `iia.worker.ts` | BOQ quantity-analysis, QA/QC report and construction method/progress report draft handlers exist | These are draft outputs, not validated engineering calculations, CAD/BIM, IFC or construction-ready deliverables; add calculation fixtures, traceable standards/units and qualified review |
| Book Builder | IIA-0012; `executor.ts`; `iia.worker.ts` | Bounded short-form manuscript draft as a project job with approval | Chapter-by-chapter resumability, editorial revisions, source checking and PDF/DOCX/EPUB export are missing |
| Commerce / Shop backend | PR #142: `feat/dia4ai-commerce-mainline` | Open draft PR; persistent cart/orders, payment verification, download grants, admin APIs and v6/v7 migrations are proposed | Not on main yet; checkout remains disabled by default; complete provider round trips, refunds/reconciliation, backup/restore and protected-download acceptance before release |
| Commerce / Shop UI | PR #146: `feat/dia4ai-commerce-ui-v3` | Open draft PR dependent on #142 | Merge only after #142 review; verify product detail, genuine samples, cart, disabled checkout, admin publish and account-gated app access |
| Catalogue SEO guides | PR #147 | Open draft PR dependent on #146 | Keep planned/enquiry records noindex and non-purchasable; verify metadata validator and content accuracy |
| Payments on current main | `apps/server/src/routes/payments.routes.ts`; `apps/server/src/data/payments.store.ts`; `server.ts` | Legacy Khalti pending-transaction verification exists; new Khalti initiation is retired; Stripe checkout returns disabled response | No live checkout activation; complete signed webhooks, idempotent event ledger, refunds, disputes, reconciliation, expiry/cancellation and entitlement lifecycle |
| Authentication / security | `apps/server/src/middleware`; `apps/server/src/server.ts`; route-specific checks | JWT auth, rate limits, production secret guard, security headers and some owner/workspace checks exist | Comprehensive route-by-route tenant isolation, session lifecycle, admin MFA, upload threat model, prompt-injection and abuse tests |
| Business / Learn / specialist apps | Existing web routes and capability catalogue | Some surfaces and older app foundations exist; complete end-to-end journeys not proven | Inventory each customer journey and link it to a real handler, persistence, entitlement, test and delivery contract |
| Admin and growth | PR #113 and commerce admin work in #142/#146 | Growth Engine MVP proposed in open PR #113; commerce admin APIs/UI proposed in #142/#146 | Keep publishing, outreach, spend and external actions approval-gated; defer non-core growth work until customer core works |
| Monitoring / operations | analytics routes, health route, CI/deployment workflows, deployment docs | Basic health, analytics, CI and manual deployment path exist | `/api/health` is liveness only; add dependency readiness, Gemini/worker/storage/payment checks, structured metrics and alerts |
| Deployment / recovery | `Dockerfile`, Compose, `README-DEPLOYMENT.md`, `docs/IIA-PRODUCTION-RECOVERY-RUNBOOK.md` | Docker/VPS deployment and recovery instructions exist in repository | Live commit/image, DNS/Caddy, secrets, persistent volumes, public smoke checks, encrypted off-host backup and restore drill remain unverified |

## 5. Capability inventory from current registry source

The source file `apps/server/src/capabilities/registry.ts` defines these entries. “Implemented” means a handler is present; it does not mean the result is acceptance-verified or suitable for sale.

| ID | Capability | Registry state | Actual scope / limitation |
|---|---|---|---|
| IIA-0001 | General AI conversation | Implemented | Gemini conversation |
| IIA-0012 | AI Book Builder | Implemented | Bounded short-form manuscript draft |
| IIA-0013 | Engineering BOQ and Quantity Analysis | Implemented | Draft calculation/quantity analysis with assumptions and review flags |
| IIA-0014 | Engineering QA/QC Report | Implemented | Structured QA/QC report draft |
| IIA-0015 | Construction Method and Work Report | Implemented | Method statement / progress report draft |
| IIA-0016 | Research and Evidence Analysis Agent | Implemented | Analyze supplied source material; does not itself prove live web research |
| IIA-0017 | Professional Writing Agent | Implemented | Draft/revise professional documents |
| IIA-0018 | Marketing and Campaign Agent | Implemented | Campaign plan and copy; no publishing/spend authority |
| IIA-0019 | Coding Assistant Agent | Implemented | Code and tests as text; does not execute/deploy generated code |
| IIA-0020 | Graphic Design Concept Agent | Implemented | Design brief/layout/prompt; does not create rendered design files |
| IIA-0002 | PDF Study Assistant | Planned | Not executable |
| IIA-0003 | Quiz Generator | Planned | Not executable as a registry capability |
| IIA-0004 | Flashcard Builder | Planned | Not executable as a registry capability |
| IIA-0005 | Study Planner | Planned | Not executable as a registry capability |
| IIA-0006 | Mock Examination | Planned | Not executable as a registry capability |
| IIA-0007 | Business Document Review | Planned | Not executable |
| IIA-0008 | Business Document Rewrite | Planned | Not executable |
| IIA-0009 | Proposal and Report Drafting | Planned | Not executable |
| IIA-0010 | Meeting-to-Actions | Planned | Not executable |
| IIA-0011 | Spreadsheet Analysis | Planned | Not executable |

## 6. Critical source/document mismatches and risks

1. **Capability count is stale in architecture prose.** Registry source has 20 definitions (10 Implemented, 10 Planned, 0 Verified); the complete-map document reports 15 (5 Implemented, 10 Planned). Make the registry the single source of truth and update docs/tests accordingly.
2. **“Implemented” is not “Verified”.** No registry entry is currently marked Verified. The public catalogue correctly labels implemented as acceptance pending; preserve that distinction.
3. **Mainline and PR work are separate.** #142/#146/#147 are open drafts and must not be described as merged or deployed.
4. **Checkout must stay closed.** Current deployment docs say new Khalti initiation is retired and Stripe checkout is disabled. PR #142 proposes a new commerce foundation but explicitly keeps `SHOP_CHECKOUT_ENABLED=false`.
5. **Legacy data write concurrency remains a risk.** Payment/project architecture uses SQLite operations, but the broader legacy application store still includes snapshot-rewrite mutations. Do not scale worker/process count without addressing this.
6. **Worker is not a generic autonomous workflow engine.** It dispatches a fixed allowlist of capability IDs and writes JSON-wrapped Gemini outputs. Durable job mechanics exist, but general multi-step workflow interpretation and validated multi-format deliverables do not.
7. **Engineering capability boundaries must stay explicit.** BOQ/QAQC/method report handlers produce AI drafts. CAD/BIM/structural/geotechnical design, issue-for-construction drawings and certified calculations are not verified.
8. **Health endpoint is liveness, not readiness.** A 200 from `/api/health` does not prove Gemini, payment, worker, storage, backups or reverse proxy health.
9. **Historical documents must be dated.** The architecture baseline and six-workstream register contain older snapshots. Prefer the latest source inspection and update date before using historical status tables.

## 7. Pull request integration map

| PR | Purpose | Current relationship / decision |
|---|---|---|
| #142 | Commerce backend, data and migrations | Open draft; integrate/review first |
| #146 | Commerce customer/admin UI | Depends on #142; integrate second |
| #147 | Noindex catalogue SEO guides | Depends on #146; integrate third |
| #138 | Two-pathway customer experience alignment | Open; review against current main and current homepage |
| #141 | Public content/editorial SEO foundations | Open; review separately; no AdSense approval claim |
| #122 | Gemini model availability fix | Open; verify whether still needed against current Gemini adapter and live model access |
| #105 | PDF dependency security update | Open; inspect current lockfile/advisory and CI before deciding |
| #108 | Shop implementation/availability documentation | Open documentation branch; reconcile with current registry and new commerce PRs |
| #114 | Dia guided solution journey specification | Open documentation branch; use as design reference, reconcile before merge |
| #113 | Growth Engine MVP | Open; secondary to core customer workflow |
| #102 / #103 / #106 | Older homepage, Dia homepage and IIA Shop/PWA work | Open older branches; compare file-by-file to main before merging; avoid duplicating newer work |
| #139 | Earlier AdSense/crawl readiness branch | Explicitly stale/diverged; do not merge wholesale; useful public-content work was salvaged into #141 |

Do not merge a branch solely because its title matches the roadmap. Compare its base/head against current main, inspect changed files, run current CI, review migration/API overlap, then decide.

## 8. Dependency-ordered execution plan

### Gate A — Reconcile and verify the foundation
- [ ] Update this matrix from any newly discovered source evidence.
- [ ] Correct the 15/5/10 stale capability count in `docs/IIA-ARCHITECTURE-COMPLETE-MAP.md`.
- [ ] Run server build and full server tests from a clean checkout.
- [ ] Run frontend build and any available type/lint checks.
- [ ] Build Docker image and run API/container smoke tests.
- [ ] Inspect latest CI run cancellation and confirm a fresh complete CI result.
- [ ] Verify the Gemini model diagnostic against the configured production key without exposing the key.

### Gate B — Make Dia reliably useful
- [ ] Add structured intent/plan contract and evaluate planner matching.
- [ ] Enforce bounded steps, token/cost/time budgets, retry/cancel and resumability.
- [ ] Add project-scoped context and cross-user/workspace negative tests.
- [ ] Test all ten implemented capability handlers with fixtures.
- [ ] Add explicit evidence/quality acceptance tests; promote no capability until it passes.

### Gate C — Finish one deliverable vertical
- [ ] Prioritize Civil Construction QA/QC and BOQ draft workflows.
- [ ] Add representative input fixtures, formulas/units checks and output validation.
- [ ] Produce real editable file formats only where supported and validated.
- [ ] Require qualified professional review before construction or contractual use.

### Gate D — Complete Shop and commerce safely
- [ ] Review and integrate #142 before #146, then #147.
- [ ] Keep checkout disabled until provider round trips and fulfilment acceptance pass.
- [ ] Test payment success/failure/replay/duplicate/refund/dispute/expiry paths.
- [ ] Test purchased-file authorization and account-scoped app licences.
- [ ] Ensure every published product has real sample, exact contents, formats, limitations, delivery and terms.

### Gate E — Production assurance
- [ ] Complete tenant-isolation and security review.
- [ ] Replace remaining snapshot-rewrite domain mutations with targeted transactional repositories.
- [ ] Verify backup and restore in an isolated environment.
- [ ] Verify production secrets, VPS image/commit, DNS/Caddy and volumes.
- [ ] Run public HTTPS, Gemini, worker, file and payment readiness checks.
- [ ] Obtain explicit deployment approval before any production deployment.

## 9. Required evidence for each completed task

Every task record must contain:

- subsystem and feature ID
- exact source files/API routes/database tables touched
- dependency and migration impact
- tests added or run, with command and result
- security/authorization impact
- artifact or UI evidence where applicable
- status: Present / Implemented / Verified / Blocked / Not verified / Deployed
- commit or PR reference
- rollback notes for schema or production changes

## 10. Guardrails

- No wholesale rewrite; preserve existing working APIs and foundations.
- Gemini is the only model provider.
- Keep exactly two primary customer pathways.
- Do not advertise planned capabilities as available.
- Do not activate checkout or payments without the verified fulfilment lifecycle and explicit release approval.
- Do not deploy production without explicit approval.
- Do not claim tests, files, actions, payments or deployments succeeded without evidence.
- Keep high-impact engineering outputs draft/advisory until qualified review and domain-specific validation exist.

**Next engineering action:** complete Gate A on a clean local checkout, then fix the registry/documentation count mismatch in a separately reviewed documentation change. This matrix itself is a planning artifact; it does not change runtime behavior.
