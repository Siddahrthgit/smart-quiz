# Dia4AI Global Competitive Platform

**Status:** implementation blueprint; this document does not claim the roadmap is already built.

**Product promise:** One AI. Every Possibility. Dia4AI helps people discover a ready-made solution, complete real work with an assistant, or build a tailored solution in one connected workspace.

## 1. Competitive objective

Compete on completed outcomes, trust, workflow continuity, affordability, and domain depth—not on claiming to have the largest model or copying another chatbot.

The platform should let a customer move from a question to a verified deliverable without losing context between tools:

1. Understand the goal and constraints.
2. Find a verified existing capability or product.
3. If none fits, create a scoped project and plan.
4. Execute bounded steps with approved tools.
5. Verify the output and preserve sources/assumptions.
6. Deliver editable artifacts and a completion receipt.
7. Reuse the project context safely in later work.

The two customer pathways remain exactly:
- **Explore Our Collection**
- **Have an Idea? Build It**

Dia is the assistant across both pathways, not a third disconnected product.

## 2. Competitive capability map

| Competitive area | Dia4AI product system | Required proof |
|---|---|---|
| General AI assistant | Dia conversations with project context | quality, latency, reliability and safety evaluations |
| Research and answers | source-aware research and document retrieval | valid source links, timestamps, grounded claims |
| Documents and knowledge | private file library, PDF extraction, retrieval and export | page-level grounding and cross-user isolation tests |
| Specialist work | engineering, education, business, writing, coding and design workflows | accepted deliverables and domain-specific test fixtures |
| Agent execution | durable plans, typed tools, resumable jobs and approvals | restart, retry, cancellation, idempotency and audit tests |
| Creation | documents, spreadsheets, presentations, software and media workflows | actual generated files, parsers/builds and preview tests |
| Personal productivity | user-configured reminders, recurring tasks and project follow-up | consent, schedule history and reliable delivery |
| Marketplace | verified catalogue, product previews, custom quotes and fulfilment | purchase-to-delivery tests and accurate product metadata |
| Business workspace | team roles, shared projects, analytics and controlled integrations | tenant-boundary, permission and audit tests |
| Trust and operations | privacy, safety, transparent limits, observability and recovery | security tests, restore drills and incident runbooks |

A registry label, UI card, generated text, or roadmap entry is not proof that a capability is production-ready. Only capabilities that pass their acceptance suite may be marked verified or sold.

## 3. Target architecture

Preserve the current Next.js + Express/TypeScript modular monolith, existing APIs, Docker deployment, and SQLite single-instance foundation. Do not introduce microservices until measured load or isolation requirements justify them.

### Experience layer
- Public Dia4AI home with the two pathways.
- Explore Our Collection with categories, honest availability, samples, limitations and pricing.
- Have an Idea? Build It intake and scoped project creation.
- Dia assistant available throughout.
- One project workspace for conversations, files, plans, approvals, runs, versions and deliverables.
- Account, usage, purchases and support.

### Control plane (deterministic server logic)
- Authentication, workspace membership and authorization.
- Capability and product registries with lifecycle status.
- Entitlements, pricing, quotas and cost budgets.
- Approval policies and feature flags.
- Audit trail, request IDs and rate limits.

The model must never grant itself permission. Every action is re-authorized by the server.

### Intelligence and orchestration
- Google Gemini is the sole model provider under the current product policy. Keep keys server-side and route all model calls through the shared Gemini adapter.
- Intent classifier selects conversation, research, specialist capability, product discovery or custom project planning.
- Planner creates a bounded, inspectable plan with inputs, expected outputs, risks and budget.
- Durable job runner persists steps, supports resume/retry/cancel and records failures.
- Specialist prompts and workflows use the shared provider adapter rather than separate unmanaged model clients.

### Tool and creation layer
- Typed, schema-validated, allowlisted tools.
- Per-tool authorization, timeout, idempotency key, rate limit, cost ceiling and audit event.
- Read-only tools by default.
- Explicit parameter-bound approval for sending, publishing, purchasing, deleting, account changes and other external side effects.
- Generated code runs only in an isolated per-job sandbox with no production secrets, restricted network, resource limits and artifact-only return path. Never execute model-generated code inside the API process.

### Knowledge and persistence
- Private per-user/per-workspace files and metadata.
- Safe file validation, extraction, chunking, retrieval and page/source references.
- Transactional repositories for users, workspaces, jobs, artifacts, orders and usage.
- Backups, integrity checks and tested restore.
- No cross-user memory, file, job or artifact access.

### Verification and delivery
- Deterministic validation appropriate to the output (schema, formulas, parsers, builds, tests, citations, file readability).
- Domain-specific review checklists and qualified human review for high-impact engineering and other regulated decisions.
- Versioned artifacts, preview, change summary, limitations and completion receipt.
- Never claim a task ran, a file was created, a payment succeeded or a deployment completed without evidence.

## 4. Competitive differentiators to build

1. **Outcome-first Dia:** users describe the result, not which AI tool to operate.
2. **One connected project memory:** conversations, sources, files, decisions and deliverables stay together with user-controlled boundaries.
3. **Specialist workflows:** deep, testable workflows for civil engineering/construction quality, education, business operations, research and software—not superficial category labels.
4. **Collection-to-custom handoff:** Dia first checks whether a verified product fits; otherwise it creates a scope and quote without pretending a planned item is available.
5. **Proof-carrying outputs:** deliverables include sources, assumptions, validation results and known limitations.
6. **Affordable and transparent access:** show exact contents, genuine previews, formats, exclusions, delivery, support, refund terms and total price before payment.
7. **Reliable execution:** jobs survive restarts, expose progress, can be cancelled, and require approval for consequential actions.

## 5. Delivery sequence

### Gate 0 — Baseline and release safety
- Reconfirm main-branch SHA, current CI, deployment workflow and live health.
- Map every route, API, database table, migration, capability, test and environment variable.
- Identify stale branches/PRs and avoid merging closed or superseded work.
- Record known defects before editing.

### Gate 1 — Reliable core
- Complete transactional persistence for legacy JSON-backed domains.
- Verify workspace/project ownership on every read and write.
- Harden Gemini timeout, quota, malformed response and missing-key handling.
- Add task budgets, usage ledger, structured redacted logs and request tracing.
- Add restart/resume/cancel/idempotency tests for jobs.

### Gate 2 — Dia orchestration
- Implement intent routing and a structured plan contract.
- Execute only registered tools and capabilities.
- Add explicit approvals, bounded retries, progress events and cancellation.
- Add evaluation fixtures for task success, factuality, source use, prompt injection, refusal, latency and token/cost budgets.

### Gate 3 — Knowledge and research
- Secure PDF and document ingestion.
- Add page-aware chunking and retrieval with source references.
- Add web research only through an explicit rate-limited search tool with URL and retrieval time.
- Test malformed files, scanned PDFs, unsupported formats and cross-workspace access.

### Gate 4 — Deliverable creation
- Prioritize verified exports: DOCX, PDF, XLSX, PPTX and structured code projects according to existing dependencies.
- Validate files by reopening/parsing them; validate code with builds/tests in isolation.
- Provide previews, revisions and version history.

### Gate 5 — Collection and commerce
- One registry drives both product discovery and executable capability availability.
- Require real samples, deliverables, file formats, limits, exclusions, price and support details.
- Complete server-verified payment, idempotent fulfilment, refunds, entitlement expiry and protected downloads before enabling checkout.
- Keep custom project scope and quote approval separate from payment.

### Gate 6 — Specialist depth and scale
- Pilot civil engineering QA/QC and BOQ workflows with traceable assumptions and independent calculations.
- Add education, business, research and software workflows using the same control plane.
- Add team workspaces, integrations and analytics only after authorization and tenant isolation tests pass.
- Measure actual usage before moving from SQLite or the current VPS topology.

## 6. Competitive scorecard

Track these metrics from real test runs and production telemetry. Do not invent scores.

- Task completion rate by workflow and difficulty.
- Human correction/rework rate.
- Citation/source correctness.
- Tool-call success and recovery rate.
- Job resume/cancel correctness.
- Median and p95 latency.
- Model cost per successful task and cost per delivered artifact.
- File/build validation pass rate.
- Cross-user isolation and authorization test pass rate.
- Payment-to-entitlement and purchase-to-delivery success.
- User return rate and repeat project usage.
- Availability, backup success and restore time.

Run the same benchmark fixtures after every material model, prompt, tool or workflow change. Compare Dia4AI against external products only on tasks where a reproducible, fair test can be run.

## 7. Non-negotiable constraints

- Google Gemini only as the model provider unless the product owner explicitly changes this policy.
- Preserve the two main customer pathways.
- Preserve working APIs and foundations; no wholesale rewrite.
- No unrestricted shell, arbitrary model-generated code execution, hidden background activity or silent external side effects.
- No false claims of live browsing, generated files, verification, product availability, sales, payment, tests or deployment.
- No checkout for unavailable products or unverified fulfilment.
- No production deployment until CI, Docker, security, backup/restore and end-to-end acceptance gates pass, followed by explicit deployment approval.

## 8. Definition of a competitive release

A release is ready only when a real user can:
1. Sign up and enter a private workspace.
2. Ask Dia to understand a task and produce a clear plan.
3. Select a verified collection item or start a custom project.
4. Upload permitted source material and receive grounded answers.
5. Run an approved multi-step workflow with visible progress.
6. Receive a real, readable, validated artifact.
7. Reopen the project after restart and continue safely.
8. Understand limits, price, privacy and what remains unverified.

**This is a staged engineering target, not a claim that the complete platform currently exists.**
