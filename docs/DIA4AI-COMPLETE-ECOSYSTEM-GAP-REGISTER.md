# Dia4AI Complete Ecosystem Gap Register

**Purpose:** One source of truth for what Dia4AI intends to provide, what the repository currently contains, what remains missing, and what evidence is required before a capability can be called production-ready.

**Baseline:** `main` at the time this document was created. This is a source-level planning and audit register, not proof of live VPS behaviour.

## 1. Status rules

Use exactly these evidence states in this register:

- **VERIFIED** — implementation exists and relevant automated tests plus acceptance evidence pass.
- **PARTIALLY VERIFIED** — some implementation or tests exist, but the full user journey, security boundary, or operational behaviour is not proven.
- **UNVERIFIED** — source or documentation suggests the feature, but implementation or acceptance evidence has not been established.
- **PLANNED** — intentionally not implemented yet.
- **BLOCKED** — cannot safely proceed until a named dependency, decision, or release gate is satisfied.
- **DEPRECATED** — retained only for compatibility or migration; must not be presented as a current product capability.

Never convert a capability to VERIFIED because a route exists, a document describes it, a PR is open, or a local build passes. Record the test/evidence link and date when status changes.

## 2. Product ownership map

Each customer-facing capability must have one permanent product owner. Other systems may call it through a documented contract; they must not reimplement it.

| Product system | Permanent responsibility | Examples |
|---|---|---|
| LEARN | Learning outcomes and assessment | Courses, tutor, study plans, quizzes, flashcards, learning progress |
| CREATE | Production of user-requested outputs | Documents, presentations, code, websites/apps, images/video/audio, design deliverables |
| WORK | Professional execution and coordination | Projects, tasks, career workspace, teams, timesheets, QA/QC records, reports |
| CONNECT | Discovery and commercial relationships | Jobs, clients, tenders, suppliers, marketplace, leads, CRM, outreach, sales pipeline |

Shared platform services (not separate customer systems): research and retrieval, evidence verification, files, calculations, translation, notifications, memory, output validation, identity and authorization, billing/entitlements, audit and observability.

## 3. Central intelligence and execution platform

| ID | Capability / control | Owner | Baseline status | Gap / acceptance requirement | Priority |
|---|---|---|---|---|---|
| CORE-01 | User-intent understanding | Dia orchestration | PARTIALLY VERIFIED | Parse a natural-language goal into a typed task brief; preserve constraints and ask only for essential missing information. Test ambiguous, multi-domain and unsafe requests. | P0 |
| CORE-02 | Task planning | Dia orchestration | UNVERIFIED | Produce a structured plan with outcomes, steps, dependencies, estimates, risks and required approvals. Validate plan schema and reject impossible plans. | P0 |
| CORE-03 | Capability routing | Platform | PARTIALLY VERIFIED | Registry exists, but routing must select only eligible, owned, available capabilities and explain unavailable ones. Add contract and routing tests. | P0 |
| CORE-04 | Workflow orchestration | Platform | PARTIALLY VERIFIED | Current worker uses fixed handler allowlists; implement durable task graph, dependencies, safe parallelism, retries, idempotency, resumability, cancellation and per-step progress. | P0 |
| CORE-05 | Execution isolation | Platform | PARTIALLY VERIFIED | Define execution budgets, timeouts, resource limits, tenant context propagation and safe boundaries for generated code or external actions. | P0 |
| CORE-06 | Output verification | Platform | PARTIALLY VERIFIED | Replace generic non-empty checks with capability-specific validation, provenance/evidence checks, completeness checks and human-review flags. | P0 |
| CORE-07 | Approval management | Platform | PARTIALLY VERIFIED | Enforce explicit approval before external side effects, paid actions, publishing, outreach, irreversible changes or production deployment. Persist approval scope and expiry. | P0 |
| CORE-08 | Delivery and revision | CREATE / shared delivery service | PARTIALLY VERIFIED | Deliver complete artifacts with previews, versioning, downloadable files, revision history and clear limitations—not only raw text/JSON. | P1 |
| CORE-09 | Progress and recovery UX | Platform | UNVERIFIED | Show understandable progress, blocked steps, retry/cancel state and final outcome. Recover cleanly after refresh, worker restart or network loss. | P1 |
| CORE-10 | Capability ownership enforcement | Platform | UNVERIFIED | Add mandatory owner/system field, unique responsibility statement, stable ID, contract version and duplicate-responsibility review. Enforce in CI. | P0 |
| CORE-11 | Registry lifecycle | Platform | PARTIALLY VERIFIED | Keep planned/implemented/verified distinct; require evidence metadata and prevent marketing/API from exposing planned capabilities as live. | P0 |

## 4. Customer-facing systems

### LEARN

| ID | Capability | Owner | Baseline status | Gap / acceptance requirement | Priority |
|---|---|---|---|---|---|
| LEARN-01 | PDF/source-grounded study assistant | LEARN | PLANNED in main registry | Upload, extract, retrieve relevant passages, answer with page references and say when the source does not contain the answer. | P1 |
| LEARN-02 | Quiz generation | LEARN | PLANNED in main registry | Generate questions and answer keys from selected sources/topics; validate correctness and source alignment. | P1 |
| LEARN-03 | Flashcards and spaced revision | LEARN | PLANNED in main registry | Persist cards, schedule revision, track recall and allow edits/deletion. | P2 |
| LEARN-04 | Study planning | LEARN | PLANNED in main registry | Create a realistic plan from goals, dates and available time; support progress and rescheduling. | P1 |
| LEARN-05 | Timed mock examination | LEARN | PLANNED in main registry | Timed sessions, scoring, explanations, attempt history and topic-level weakness analysis. | P2 |
| LEARN-06 | Courses and learning paths | LEARN | UNVERIFIED | Define curriculum, lessons, prerequisites, progress, assessments and completion evidence. Audit open education PR before treating it as available. | P1 |
| LEARN-07 | Tutor and skill development journey | LEARN | UNVERIFIED | Connect explanations, practice, feedback and measurable competency progression in one journey. | P2 |

### CREATE

| ID | Capability | Owner | Baseline status | Gap / acceptance requirement | Priority |
|---|---|---|---|---|---|
| CREATE-01 | Professional writing and document drafts | CREATE | PARTIALLY VERIFIED | Existing writing capability needs factuality, structure, revision and artifact acceptance tests. | P1 |
| CREATE-02 | Reports, proposals and business documents | CREATE | PARTIALLY VERIFIED | Registry has planned document capabilities; reconcile overlap and assign one owner before implementation. | P1 |
| CREATE-03 | PDF/DOCX/XLSX/PPTX rendering | CREATE | UNVERIFIED | Produce valid, formatted files; verify opening, layout, tables, fonts, pagination and download permissions. | P1 |
| CREATE-04 | Code generation and review | CREATE | PARTIALLY VERIFIED | Existing coding assistant does not execute or deploy code. Add test generation/review evidence and safe isolated preview workflow before claiming runnable output. | P1 |
| CREATE-05 | Website and app builder | CREATE | UNVERIFIED | Build, preview, test, revise and export/deploy only after explicit approval; isolate generated projects and secrets. | P1 |
| CREATE-06 | Image, video and audio production | CREATE | UNVERIFIED | Connect supported generation providers through explicit contracts; track cost, rights, job state, output quality and user approval. | P2 |
| CREATE-07 | Design and engineering deliverables | CREATE | PARTIALLY VERIFIED | Current design capability prepares concepts/prompts, not rendered images. Add validated CAD/BIM/drawing or other specialist output only with domain-specific checks. | P2 |
| CREATE-08 | Deliverable packaging and revision | CREATE | UNVERIFIED | Bundle source, output, assumptions, evidence, version and review status; make revisions traceable. | P1 |

### WORK

| ID | Capability | Owner | Baseline status | Gap / acceptance requirement | Priority |
|---|---|---|---|---|---|
| WORK-01 | Project and task workspace | WORK | PARTIALLY VERIFIED | Confirm durable project/task ownership, status transitions, assignment, due dates, activity history and cross-user access tests. | P1 |
| WORK-02 | Professional career workspace | WORK | UNVERIFIED | Profile, CV, portfolio, experience evidence and editable career history with privacy controls. | P2 |
| WORK-03 | Interview and career preparation | WORK | UNVERIFIED | Role-specific practice, feedback, progress and evidence-based recommendations. | P2 |
| WORK-04 | Team collaboration | WORK | UNVERIFIED | Roles, invitations, project membership, access revocation, activity audit and tenant isolation. | P2 |
| WORK-05 | Timesheets and scheduling | WORK | UNVERIFIED | Time entries, approvals, calendar/task links, export and audit history. | P2 |
| WORK-06 | Engineering QA/QC records | WORK | PARTIALLY VERIFIED | Existing report-drafting foundations need controlled templates, project/specification traceability, reviewer sign-off and validation. Drafts must remain clearly marked until approved. | P0 |
| WORK-07 | Engineering project coordination | WORK | PARTIALLY VERIFIED | BOQ, method statement and progress-report drafts exist; add revision control, source records, calculations, assumptions and technical review gates. | P0 |
| WORK-08 | Professional document management | WORK | UNVERIFIED | Controlled versions, approvals, retention, access policy and audit trail for project records. | P1 |

### CONNECT

| ID | Capability | Owner | Baseline status | Gap / acceptance requirement | Priority |
|---|---|---|---|---|---|
| CONNECT-01 | Verified client discovery | CONNECT | UNVERIFIED | Source every lead from public evidence; store source URL, date checked, need and fit. Never invent people or contact details. | P0 |
| CONNECT-02 | Job and career opportunity discovery | CONNECT | UNVERIFIED | Search current public listings, preserve source/date/deadline and deduplicate. | P1 |
| CONNECT-03 | Tender and project discovery | CONNECT | UNVERIFIED | Source official/public notices, capture eligibility, scope, deadlines and source evidence. | P1 |
| CONNECT-04 | Supplier and service-provider matching | CONNECT | UNVERIFIED | Verified supplier identity, location, service fit, source and comparison criteria. | P2 |
| CONNECT-05 | Lead CRM and sales pipeline | CONNECT | UNVERIFIED | Persist prospect, source, status, owner, next action, notes, suppression and audit trail. | P0 |
| CONNECT-06 | Personalized outreach drafting | CONNECT | PARTIALLY VERIFIED | Prepare drafts from verified public facts; require user approval for each send; log sent messages and replies. No autonomous contacting. | P0 |
| CONNECT-07 | Marketplace catalogue and listings | CONNECT | PARTIALLY VERIFIED | Reconcile open marketplace/catalogue PRs; ensure accurate availability, owner, price, sample, fulfilment and moderation. | P1 |
| CONNECT-08 | Quotes, orders and fulfilment | CONNECT | BLOCKED | Require durable server-priced quote/order records, clear terms, verified payment event, fulfilment proof and dispute/refund handling. | P0 |
| CONNECT-09 | Commission and revenue settlement | CONNECT | BLOCKED | If adopting the proposed commission model, calculate only from verified completed/paid transactions with immutable ledger and reconciliation. | P2 |
| CONNECT-10 | Buyer/seller messaging and relationship history | CONNECT | UNVERIFIED | Consent, retention, moderation, abuse controls and account-scoped conversations. | P2 |

## 5. Shared platform foundations

| ID | Shared capability | Baseline status | Gap / acceptance requirement | Priority |
|---|---|---|---|---|
| SH-01 | Identity, authentication and session lifecycle | PARTIALLY VERIFIED | Audit login, logout, expiry, revocation, password/session security and recovery paths. | P0 |
| SH-02 | Tenant and resource authorization | PARTIALLY VERIFIED | Test every read/write/search/download/background-job/memory path against cross-account access. | P0 |
| SH-03 | File ingestion and extraction | PARTIALLY VERIFIED | Validate file type/size, malware risks, extraction failures, OCR/scanned pages and resource limits. | P0 |
| SH-04 | Semantic retrieval and citations | UNVERIFIED | Chunking, retrieval quality, page/section citations, source freshness and multi-document traceability. | P1 |
| SH-05 | Research and external-source verification | PARTIALLY VERIFIED | Store source URL, timestamp, extracted claim and confidence; distinguish sourced facts from assumptions. | P0 |
| SH-06 | Memory and user context | UNVERIFIED | Explicit scope, user controls, deletion/retention rules and tenant isolation. | P1 |
| SH-07 | Billing, entitlements and usage | PARTIALLY VERIFIED | Server-authoritative pricing, idempotent entitlement changes, quota enforcement, invoices/receipts and lifecycle tests. | P0 |
| SH-08 | Payments and reconciliation | BLOCKED | Current main has checkout initiation disabled/retired. Do not enable until signed/verified provider events, duplicate protection, refunds, reconciliation and end-to-end tests pass. | P0 |
| SH-09 | Notifications | UNVERIFIED | Reliable in-app/email notification delivery, retries, user preferences and event audit. | P2 |
| SH-10 | Audit trail | PARTIALLY VERIFIED | Record actor, action, resource, timestamp, outcome and correlation ID for sensitive operations; protect logs from tampering and data leakage. | P0 |
| SH-11 | Data lifecycle and backups | PARTIALLY VERIFIED | Document retention, export/deletion, backup encryption, restore drills and recovery objectives. | P0 |
| SH-12 | Observability and operations | PARTIALLY VERIFIED | Readiness checks, structured logs, metrics, alerts, worker health, cost monitoring and incident runbooks. | P0 |
| SH-13 | Accessibility and responsive UX | UNVERIFIED | Keyboard, screen-reader, contrast, mobile layout and browser acceptance for primary journeys. | P1 |
| SH-14 | Localization and language support | UNVERIFIED | Define supported languages, translation quality checks, locale formatting and fallback behaviour. | P2 |

## 6. Architecture and governance controls

| ID | Control | Baseline status | Required outcome | Priority |
|---|---|---|---|---|
| GOV-01 | One owner per capability | UNVERIFIED | Add a required owner field to the registry and ownership map; reject missing/invalid owners. | P0 |
| GOV-02 | Unique responsibility / duplicate detection | UNVERIFIED | Every capability has one responsibility statement; review overlapping descriptions and enforce duplicate checks in CI. | P0 |
| GOV-03 | Typed capability contracts | PARTIALLY VERIFIED | Version input/output schemas, errors, permissions, budgets and compatibility rules. | P0 |
| GOV-04 | Dependency map | UNVERIFIED | Record prerequisites and prevent circular dependencies or premature release. | P1 |
| GOV-05 | Test-to-capability traceability | UNVERIFIED | Each capability links unit, integration, security and acceptance tests. | P0 |
| GOV-06 | Release-state enforcement | PARTIALLY VERIFIED | Public UI, API and marketing must derive availability from the same authoritative state. | P0 |
| GOV-07 | PR and branch coordination | UNVERIFIED | Maintain one implementation matrix; identify stale/overlapping branches; reconcile diffs before merge. Never merge a PR solely because it is open. | P0 |
| GOV-08 | Architecture documentation consistency | PARTIALLY VERIFIED | Resolve conflicting capability totals and keep architecture map, registry, gap register and release notes aligned. | P0 |

## 7. Priority sequence

This sequence prioritizes safe, useful end-to-end outcomes over breadth.

### P0 — Control and prove the foundation
1. Make the registry and architecture map agree; add permanent ownership and evidence fields.
2. Create the central capability/dependency/test register and enforce it in CI.
3. Strengthen tenant isolation, authorization, audit and session lifecycle.
4. Upgrade orchestration and capability-specific verification enough to run one recoverable end-to-end task.
5. Finish one civil engineering WORK journey: user brief → BOQ/QA-QC draft → assumptions/evidence → technical review → versioned deliverable.
6. Build CONNECT's verified lead record and approval-gated outreach draft journey.
7. Keep payment initiation disabled until the complete verified payment and fulfilment lifecycle passes.

### P1 — Complete useful customer journeys
1. LEARN: source-grounded study → quiz → progress.
2. CREATE: brief → formatted deliverable → preview → revision → download.
3. WORK: project → task → controlled records → review → closeout.
4. CONNECT: verified discovery → CRM → approved outreach → response tracking.
5. Add resilient progress, cancellation, recovery and user-facing evidence.

### P2 — Expand only after evidence
1. Courses, advanced tutoring and spaced revision.
2. Teams, timesheets and advanced career tools.
3. Supplier matching, marketplace transactions and commission settlement.
4. Multimedia generation and specialist engineering/CAD workflows.
5. Localization and advanced notifications.

## 8. Repository coordination snapshot

The following open PRs were visible during the baseline review. This is a coordination snapshot, not a merge recommendation. Recheck current PR state and branch diffs before acting.

- #154 — Education learning flow.
- #153 — Canonical product identity and 90-day scope.
- #152 — Non-assistant app and marketplace collection.
- #142 — Commerce backend/data foundation.
- #146 — Commerce/catalogue/admin UI.
- #148 — Master implementation matrix.
- #149 — Product-first public website.
- #151 — Optional self-hosted model API. Review against the current Gemini-only direction before accepting any provider-policy change.
- Older open PRs include overlapping product, homepage, SEO, growth and capability work; inspect branch age and divergence before reuse.

**Coordination rule:** no parallel PR should redefine the same product boundary, capability owner, database lifecycle or route contract without an explicit dependency and reconciliation note.

## 9. Definition of done for any capability

A capability may be marked VERIFIED only when all applicable items are true:

- [ ] Has a stable unique ID and exactly one permanent product owner.
- [ ] Has one clearly bounded responsibility and no duplicate implementation.
- [ ] Has versioned input/output and error contracts.
- [ ] Has explicit authentication, authorization, tenant scope and approval policy.
- [ ] Has cost, time, retry, idempotency and resource limits.
- [ ] Has unit and integration tests.
- [ ] Has security tests, including cross-tenant access where relevant.
- [ ] Has an end-to-end acceptance test for the real user journey.
- [ ] Produces the promised artifact/action, not merely a placeholder or plan.
- [ ] Verifies output quality and preserves evidence/provenance.
- [ ] Has observable logs, failure states and recovery behaviour.
- [ ] Has documentation and UI availability consistent with actual status.
- [ ] Has a release record identifying the tested commit and date.

## 10. Audit limitations and next update

This register is grounded in a source-level review of the repository's main capability registry, relevant application architecture and open PR metadata. It does **not** prove live VPS configuration, DNS/Caddy state, production environment variables, live payment-provider access, real email delivery or browser acceptance.

For each future update, record:
- audit date and commit SHA;
- files and PRs inspected;
- status changes with test/evidence links;
- newly discovered gaps;
- accepted/rejected scope changes;
- release blockers and owner.

**Do not mark a feature live because a PR is open or a roadmap item is documented.** Production availability requires verified implementation, acceptance evidence and an approved release.
