# IIA Architecture Map

**Inspection update:** 2026-11-21  
**Scope:** repository implementation and CI evidence. This document is not a live VPS or production certification.

## Product direction

**IIA — The Global AI Infrastructure Trained to Do Any Task.**

**IIA Pro:** NPR 1,500 per 30-day access period. The intended product is one inclusive plan, with fair-use, safety, provider-quota and external-cost controls. The repository currently supports a verified Khalti 30-day entitlement path; it does not yet implement a complete recurring subscription lifecycle.

Gemini remains the only model provider. The current deployment remains a modular monolith on the existing Docker/VPS topology.

## Runtime layers

1. **Web/API:** Next.js web application, Express API, authentication, rate limits, security headers and configured CORS.
2. **Capability contract:** registry, lifecycle status, input/output modes, authentication, entitlement and approval policies.
3. **Control-plane metadata:** agents, tool definitions and bounded workflow definitions. Registry references are validated, but a generic workflow interpreter is not yet implemented; the current worker dispatches supported capability IDs through explicit handlers.
4. **Execution:** direct allowlisted execution for eligible low-risk capabilities; SQLite-backed project jobs for durable work; worker claim/retry; explicit approval gate for approved project jobs.
5. **AI provider:** shared server-side Gemini service; credentials remain server-side.
6. **Persistence:** SQLite is the production backend; versioned migration and recovery scripts exist. Payment ledger writes now use targeted SQLite transactions. The broader legacy application store still uses snapshot-rewrite persistence and remains a concurrency risk.
7. **Projects:** workspace-scoped projects, jobs, artifacts, verification, approvals, audit and usage records.
8. **Commercial:** Khalti order creation, server-side lookup verification, idempotent 30-day entitlement fulfilment and server-side entitlement checks. All Stripe checkout (Pro and business services) remains disabled until signed webhook verification and verified fulfilment exist.
9. **Artifacts:** generated file metadata, SHA-256/size verification and controlled download path checks. Book output is currently a JSON-wrapped Gemini response, not a formatted PDF/DOCX/EPUB book.
10. **Deployment:** Docker, persistent volumes, Caddy/VPS topology and controlled migration/rollback runbook. Live VPS state is not verified by repository CI.

## Capability contract

Every implemented capability must declare:

- stable IIA ID, category and honest lifecycle status
- description and supported input/output modes
- authentication and entitlement policies
- human-approval policy
- agent and workflow bindings
- verification policy
- executable handler
- regression and acceptance coverage

Planned entries are roadmap records only and must not expose executable endpoints.

## Current capability coverage in this branch

| Capability | State | Actual scope |
|---|---|---|
| IIA-0001 General AI conversation | Implemented | Shared Gemini-backed conversation handler |
| IIA-0012 AI Book Builder | Implemented | One bounded Gemini manuscript-draft request, submitted as a project job and held for explicit approval |
| IIA-0013 Engineering BOQ and Quantity Analysis | Implemented | Project job; explicit approval; Gemini draft with assumptions/review flags |
| IIA-0014 Engineering QA/QC Report | Implemented | Project job; explicit approval; structured QA/QC draft |
| IIA-0015 Construction Method and Work Report | Implemented | Project job; explicit approval; structured method/progress draft |

The former 1,000-listing target and synthetic service catalogue have been removed. The IIA World catalogue now reads the registered capability API and displays only actual registry entries with their lifecycle status. Current `main` registry: 15 registered capabilities, 5 implemented and 10 planned; implemented does not mean acceptance-verified. No capability should be promoted to `verified` until acceptance tests exercise its real execution path.

## Book Builder limitations

The Book Builder now validates and retains its bounded specification (1–8 short chapters, maximum 1,800 words), uses a declared book agent/tool/workflow, requires approval before project-job execution, and writes a verified job artifact. The shared Gemini service allows up to 3,000 output tokens per request, so this is a short-form draft rather than a full-length book.

It is **not yet a complete book-production system**:
- the worker performs one Gemini generation call, not a resumable chapter-by-chapter workflow
- cross-chapter consistency and source verification are not independently evaluated
- PDF/DOCX/EPUB rendering and format validation are missing
- human editorial review and revision/version workflows are incomplete
- provider output limits may prevent the requested manuscript word count from being achieved

Do not advertise formatted book exports or guaranteed full-length manuscripts until those stages exist and pass tests.

## Payment and data integrity

- Canonical IIA Pro amount in the application payment service: NPR 1,500 (150,000 paisa units).
- Khalti verification uses server-side provider lookup with exact pidx, purchase-order ID, amount, non-refunded status and transaction ID checks; production requires an explicit approved API base and never silently falls back to the sandbox. Browser return parameters alone do not grant access.
- SQLite order creation, checkout attachment, failure updates and fulfilment use row-level SQL operations; entitlement renewal and order completion are committed in one `BEGIN IMMEDIATE` transaction.
- Replayed fulfilment returns the existing entitlement rather than extending access again.
- The wider application store still uses whole-snapshot delete/reinsert writes; migrate those domain mutations to targeted repositories before multi-process or high-concurrency operation.
- Refunds, disputes, reconciliation, provider event history, automatic cancellation/expiry events and recurring subscription fulfilment remain incomplete.
- All Stripe checkout remains disabled until signed webhook processing, idempotent event handling, refunds/reconciliation and verified service/entitlement fulfilment exist.

## IIA World and capability notes

The capability API and IIA World catalogue are registry-backed. The catalogue exposes an expandable notes panel sourced from each capability's registry metadata. The current note model surfaces the fields that exist today; richer examples, limits, safety rationale, execution stages and prior-output history remain to be added. The intended note contract is:

- what the capability does and who it serves
- required inputs and produced outputs
- execution stages and examples
- limits, safety boundaries and verification
- agent, tools and workflow
- authentication, Pro entitlement and fair-use policy
- approval requirements and current availability status

The frontend must consume this registry model rather than maintain a separate hard-coded catalogue.

## Business, Learn and Engineering

Business and Learn surfaces exist, but complete end-to-end product journeys are not yet proven. The current registered Business/Learn capabilities remain planned unless they have actual handlers and acceptance tests.

The project foundation is present, and BOQ/QA/QC/construction-report draft workflows are now implemented as bounded project jobs. Actual civil/structural/geotechnical design, CAD/BIM/MEP drawing generation, engineering calculations, IFC/issue-for-construction outputs, sample-project library, drawing revisions and end-to-end custom engineering-project delivery are not yet verified executable products. Engineering outputs must remain draft-only and require qualified professional review before construction use.

## Non-completion conditions

IIA must not be declared production-complete while any of these remain unresolved:

- broader SQLite domain mutations still use snapshot replacement
- generic workflow execution, durable step state and resumability are incomplete
- Book Builder chapter orchestration and PDF/DOCX/EPUB export are missing
- IIA World UI and complete capability notes are missing
- Business, Learn and Projects journeys lack full end-to-end acceptance evidence
- engineering products/drawings and custom-project delivery lack validated real outputs
- refunds, reconciliation and complete subscription lifecycle are missing
- frontend build, Docker smoke tests and the current PR CI are not green
- production VPS deployment, secrets, public endpoints, backup and restore are not verified
- `dia4ai.com` DNS/Caddy cutover is not yet complete
- Gemini credentials/quota and Khalti live configuration have not been production-tested
