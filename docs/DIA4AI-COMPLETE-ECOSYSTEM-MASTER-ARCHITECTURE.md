# Dia4AI Complete Ecosystem — Master Architecture

Status: proposed implementation baseline  
Branch: feature/dia4ai-complete-ecosystem-blueprint  
Product: Dia4AI / Dia  
Repository: Siddahrthgit/smart-quiz  
Runtime direction: existing Next.js + Express modular monolith; shared server-side Gemini adapter  
Purpose: define a complete, non-overlapping product and execution architecture before expanding implementation.

## 1. Product rule

Dia4AI is one ecosystem, not a collection of disconnected AI pages.

**Customer experience:** one Dia entry point; the user states an outcome in ordinary language.  
**Internal system:** Dia understands the request, plans it, selects registered capabilities, coordinates agents/tools, executes permitted steps, verifies outputs, and delivers results.

The user must not need to understand the internal architecture. Internal complexity belongs to Dia; the user experience remains goal-oriented.

## 2. Non-negotiable separation of concepts

These concepts must not be conflated:

- **Product system:** a customer-facing area with a distinct user purpose.
- **Capability:** a named unit of user value exposed by the product (for example, CV Builder).
- **Agent:** a reasoning role that may coordinate one or more capabilities/tools (for example, Career Agent).
- **Tool:** one bounded operation with a single responsibility (for example, PDF text extraction).
- **Workflow:** an explicit sequence/graph connecting capabilities and tools.
- **Engine:** shared platform infrastructure used by many workflows (for example, verification).
- **Job:** one persisted execution instance requested by a user.
- **Artifact:** a versioned output or source file associated with a job/project.

A tool has exactly one primary owner and one canonical implementation. Other systems may call it through its contract; they must not create a duplicate implementation.

## 3. Customer-facing product systems

There are four primary systems. They are navigation/ownership boundaries, not silos.

### A. LEARN — acquire knowledge and improve capability

Owns:
- Courses and structured learning paths
- Tutor and concept explanations
- Study plans and learning schedules
- Quiz and practice-test creation
- Flashcards and spaced revision
- Notes and study guides
- Language learning
- Skill development and learning progress

Does not own:
- Job vacancy discovery (CONNECT)
- Professional CV creation (WORK)
- General-purpose document production (CREATE)
- Generic research infrastructure (shared RESEARCH service)

### B. CREATE — produce a new artifact

Owns:
- Document Studio (general documents and formatted files)
- Writing Studio (drafting and editing prose)
- Presentation Maker
- Image Studio
- Video Studio
- Audio Studio
- Website Builder
- App Builder
- Code Studio (source generation/review; execution is a separate sandboxed service)
- 3D Studio
- Product/visual design
- Engineering document/design drafting, only within verified scope

Does not own:
- Persistent project/task tracking (WORK)
- Learning assessment (LEARN)
- Client discovery and sales pipeline (CONNECT)
- Generic file parsing (shared FILES service)

### C. WORK — perform and manage professional work

Owns:
- Work Desk / professional workspace
- Career profile and career management
- CV Builder and portfolio assembly
- Interview preparation
- Professional task and deliverable tracking
- Project Workspace and project records
- Task Manager
- Project Scheduler
- Team Workspace and assignments
- Timesheets and work logs
- QA/QC work records and inspection workflow
- Engineering project coordination and technical review status
- Professional report register and revision tracking

Does not own:
- Job vacancy search and external lead discovery (CONNECT)
- General artifact rendering (CREATE)
- Learning courses and skill curriculum (LEARN)
- Shared job execution runtime (platform execution engine)

### D. CONNECT — discover and transact with people, organizations and opportunities

Owns:
- Job Finder (vacancy discovery)
- Client Finder
- Business Finder
- Opportunity Finder
- Tender Finder
- Supplier Finder
- Product Marketplace
- Service Marketplace
- Lead Manager / CRM
- Outreach Manager
- Sales Pipeline
- Product Pricing and offer catalogue
- Buyer/seller matching and transaction handoff

Does not own:
- CV writing (WORK)
- Product/document generation (CREATE)
- General task execution (shared execution engine)
- Payment provider ledger (shared commerce/billing infrastructure)

## 4. Shared specialist services (not additional customer systems)

These are reusable services with one canonical implementation. They may be invoked by any product system.

| Service ID | Single responsibility | Used by |
|---|---|---|
| research.retrieve | Retrieve information from configured sources and return source metadata | All systems |
| research.verify | Check claims against supplied/retrieved evidence and flag gaps | All systems |
| data.analyze | Analyze structured datasets and produce calculations/statistics | Learn, Create, Work, Connect |
| files.ingest | Validate, parse and extract content from supported files | All systems |
| files.retrieve | Retrieve authorized passages/pages from user files | All systems |
| files.render | Convert supported content into downloadable file formats | Create, Work |
| translate.text | Translate text while preserving meaning/format | All systems |
| calculate.numeric | Perform deterministic arithmetic/unit calculations | Learn, Create, Work, Connect |
| notify.dispatch | Deliver user-authorized notifications | All systems |
| memory.context | Retrieve authorized user/project memory under explicit privacy controls | All systems |
| verify.output | Apply schema, completeness, consistency and domain checks | All systems |
| commerce.price | Calculate a quote/price from approved pricing rules | Connect, Shop |
| commerce.payment | Initiate and verify approved payment-provider transactions | Connect, Billing |
| identity.authorize | Enforce user, workspace, role and resource permissions | All systems |
| audit.record | Record security-sensitive and consequential state changes | All systems |

Research, data analysis, file handling, verification, translation, calculations, memory, payments and notifications are shared services—not duplicate product systems.

## 5. Dia central intelligence and orchestration

Dia is the single user-facing assistant and the control point for all workflows. Its shared engines have distinct responsibilities:

1. **Understanding Engine** — classify intent, extract constraints, identify missing essential information and preserve user context.
2. **Planning Engine** — create a bounded task graph with dependencies, acceptance criteria and estimated resource budgets.
3. **Capability Router** — select only registered, enabled and authorized capabilities.
4. **Orchestration Engine** — coordinate independent tools, run safe independent steps in parallel, and sequence dependent steps.
5. **Execution Engine** — dispatch approved work to typed handlers/workers; it does not grant permissions.
6. **Verification Engine** — check outputs independently where possible; distinguish verified facts, assumptions and unverified claims.
7. **Approval Manager** — request parameter-bound approval for external or consequential actions.
8. **Delivery Engine** — assemble artifacts, evidence, status, limitations and next steps into a useful result.

These are platform engines, not eight additional customer-facing tools. Authorization, billing, entitlements and audit remain deterministic server responsibilities and are never delegated to Gemini.

## 6. Unique tool ownership rules

Every capability/tool registration must include:

- Stable unique ID and version
- One primary product owner (LEARN, CREATE, WORK, CONNECT, or SHARED)
- One-sentence responsibility statement
- Explicit non-responsibilities (what it must not do)
- Typed input and output schemas
- Handler reference and supported workflow references
- Authentication, workspace and entitlement requirements
- Risk/side-effect classification
- Human-approval requirement
- Timeout, retry, token and cost budgets
- Idempotency behavior where relevant
- Verification policy and test evidence
- Lifecycle state: planned, implemented, verified, or disabled

Registry validation must reject duplicate IDs, duplicate canonical handler ownership, missing schemas, missing policy declarations, and invalid workflow references. Similar names are not enough to justify separate tools: if responsibilities and outputs are the same, they are one capability with different presets.

## 7. Intent routing examples

| User request | Primary system(s) | Shared services |
|---|---|---|
| Teach me AutoCAD | LEARN | memory.context, data.analyze where needed, verify.output |
| Create a construction-company website | CREATE | research.retrieve, files.render, verify.output |
| Prepare a QA/QC report for my project | WORK + CREATE | files.ingest, research.verify, verify.output |
| Find GCC civil QA/QC jobs | CONNECT + WORK | research.retrieve, research.verify |
| Find clients for my engineering service | CONNECT | research.retrieve, research.verify, commerce.price |
| Launch a digital product | CREATE + CONNECT + WORK | research.retrieve, files.render, commerce.price, verify.output |
| Analyze my project spreadsheet | WORK | files.ingest, data.analyze, verify.output |

A workflow may call tools owned by different systems. Ownership stays singular; access is through declared contracts.

## 8. Execution lifecycle

1. Authenticate the user and resolve the active workspace/project.
2. Understand and classify the request.
3. Resolve ambiguity; ask only for essential missing inputs.
4. Build a task graph and acceptance criteria.
5. Resolve capabilities from the registry; reject planned/disabled capabilities.
6. Check ownership, role, entitlement, quota, risk and tool permissions server-side.
7. Create a durable job and step records for multi-step work.
8. Execute typed, allowlisted tools with bounded retries, timeouts and cost.
9. Persist redacted inputs/outputs, evidence, artifacts and audit events.
10. Verify outputs; retry or report a specific failure when possible.
11. Pause for explicit approval before sending, publishing, purchasing, charging, deleting, deploying, or changing external systems.
12. Deliver versioned outputs and a truthful completion receipt.

A Gemini response alone is never proof that a job completed.

## 9. Safety, privacy and trust boundaries

- Keep the existing shared server-side Gemini adapter; do not add another model backend without a deliberate product-policy change.
- Model output, user uploads, retrieved webpages and tool results are untrusted data.
- No arbitrary shell execution or model-generated code inside the API process.
- Generated code runs only in a per-job isolated sandbox with no production secrets, restricted network access and resource limits.
- Enforce user/workspace ownership on every read, write, search, download, export, background job and memory operation.
- Require explicit approval tied to exact action parameters for external side effects.
- Keep immutable audit events for approvals, payments, messages, publishing, deletion and privileged changes.
- Apply request, token, runtime, storage and monetary budgets.
- Engineering, legal, financial, medical and safety-related outputs remain drafts/advisory until reviewed by a qualified person.
- Never fabricate leads, contact details, sources, job vacancies, prices, certifications or execution results.

## 10. Product interface

The default customer experience is one command-oriented Dia entry point:
- One prompt for the user's goal
- Optional source-file attachment
- Clear interpretation/plan before substantial execution
- Visible progress and approval requests
- One result area with deliverables, evidence, limitations and next steps
- Project history containing jobs, versions, source files and approvals

The four product systems may appear as discoverable destinations, but users are never required to choose a system before giving Dia a goal. Internal engines and tool names should not clutter the default experience.

## 11. Implementation boundaries for this repository

Preserve the existing modular monolith:
- `apps/web`: Next.js experience
- `apps/server`: Express API, authentication, control plane, orchestration, domain services and persistence
- Existing shared Gemini service: only provider transport
- Existing capability registry/executor: extend through typed contracts, not parallel registries
- Existing SQLite jobs/artifacts/approvals/audit/usage foundations: extend after verifying migrations and tests
- Existing Docker/VPS topology: do not introduce microservices without measured need

Do not rewrite the application or change production data/payment/deployment configuration as part of architecture definition.

## 12. Delivery sequence and acceptance gates

### Phase 0 — Reconcile and freeze the architecture
- Resolve conflicting/stale architecture documents against current code and tests.
- Inventory every current route, capability, handler, workflow, data table and UI surface.
- Produce a unique ownership map and lifecycle status for every registered capability.
- Confirm current branch, working-tree/remote state and baseline test results.

**Gate:** no duplicate ownership; every existing capability has an evidence-backed status.

### Phase 1 — Reliable control plane
- Normalize capability/agent/tool/workflow contracts.
- Validate registry uniqueness and references at startup/test time.
- Enforce authorization, entitlement, risk, approval and budget policies at the server boundary.
- Add structured run/step state, cancellation and resumability.

**Gate:** policy-bypass, cross-user and retry/idempotency tests pass.

### Phase 2 — Dia orchestration
- Add bounded task planning and registry-backed routing.
- Add workflow execution over existing durable jobs.
- Add verification and truthful completion receipts.
- Keep tool execution deterministic and separate from model planning.

**Gate:** multi-step workflows survive restart, resume safely and never execute undeclared tools.

### Phase 3 — Deliver real customer journeys
Implement one complete, tested vertical slice at a time:
1. Learn: source-grounded study workflow, quiz/revision and saved progress.
2. Create: professional document workflow with editable/downloadable artifact.
3. Work: project workspace, QA/QC records, revisions and review state.
4. Connect: verified opportunity/lead discovery, CRM and approval-gated outreach.

**Gate:** each advertised capability has a real handler, UI, persistence, verification, permissions and end-to-end tests.

### Phase 4 — Shared services and commerce
- Complete safe file ingestion/retrieval and supported rendering.
- Add evidence-aware research and deterministic data analysis.
- Complete payment verification, entitlement expiry, refunds and reconciliation before enabling checkout.
- Add notification and memory controls.

**Gate:** security, billing and privacy tests pass; no checkout is enabled prematurely.

### Phase 5 — Production assurance
- CI, frontend checks, backend tests, Docker build and API smoke tests.
- Transactional persistence and concurrent-write tests.
- Backup/restore drill, retention/deletion verification and operational runbooks.
- VPS deployment and live smoke checks.
- Accessibility, performance, rate limits, monitoring and cost controls.

**Gate:** release checklist passes with evidence; no roadmap item is represented as live.

## 13. Current implementation truth

This document is a target architecture, not a claim that the ecosystem is already implemented. The current repository contains useful foundations, but existing architecture notes report gaps in broad tool coverage, generic workflow execution, tenant-safe authorization, parts of persistence/payment lifecycle, end-to-end customer journeys and production assurance. Those claims must be reconciled against the exact current branch and tests before implementation decisions.

**Definition of complete:** every advertised capability is uniquely owned, executable, authorized, tested, observable, recoverable and able to produce a verified result—or it is clearly marked planned/disabled.
