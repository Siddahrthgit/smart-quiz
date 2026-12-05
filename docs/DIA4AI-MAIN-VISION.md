# Dia4AI — Main Product Vision

Status: product direction and implementation blueprint
Brand/domain: Dia4AI — https://dia4ai.com
Core assistant: Dia
Codebase: existing IIA modular monolith (Next.js + Express/TypeScript)
Model policy: Google Gemini only; provider credentials stay server-side

## Product promise

Dia4AI is one affordable AI ecosystem that helps people find ready-made solutions, get ongoing assistance with everyday work, and customize or create tools and applications around their own requirements.

The product is not three disconnected apps. It is one account, one Dia assistant, one project/workspace system, one capability catalogue, and one billing and usage ledger. The customer experience has three connected pillars: Explore Our AI Agents, Explore Our Collection, and One Integrated AI — Dia. The custom-build journey, Have an Idea? Build It, is a core workflow coordinated by Dia and can use both specialist agents and collection products.

**Positioning:** One AI. Every Possibility.
**Customer promise:** Buy it. Use it. Customize it. Build it.

## The three connected customer pillars

### 1. Explore Our AI Agents — specialist capabilities

A discoverable directory of specialist agents and capabilities across engineering, education, business, research, writing, software, productivity, design and marketing. The directory must be driven by the live capability registry and show implemented, verified and planned states honestly. A planned entry is not executable; an implemented entry is not marketed as verified until its acceptance checks pass. Dia can route a user's task to an eligible capability only after server-side authorization, entitlement and quota checks.

### 2. Explore Our Collection — ready-made products

A discoverable catalogue of useful AI products, templates, workflows, documents, and specialized services.

Customer journey:
1. Browse and search by goal, audience, category, price, and availability.
2. Preview a real example, scope, inputs, output format, delivery estimate, and price.
3. Purchase only after availability, terms, and total price are explicit.
4. Open the purchased product in the Dia workspace.
5. Customize it with Dia and save/export the result.

Catalogue states are mandatory: available, beta, planned, disabled. A listing is purchasable only when its handler, delivery path, price, entitlement, and support process are verified. Never represent a planned feature as a ready-made working product.

### 3. One Integrated AI — Dia, available throughout the platform

Dia supports a user's day through explicit tasks and projects, not by claiming invisible or unlimited background activity.

Initial useful workflows:
- Plan a day and turn goals into a task list.
- Draft, summarize, explain, translate, and review supported files.
- Help with study, research, work documents, and business workflows.
- Keep project context, decisions, notes, and generated artifacts together.
- Provide reminders/scheduled actions only when the user explicitly enables and configures them.
- Report what was completed, what failed, what needs approval, and what remains.

Memory must be user-scoped, transparent, editable/deletable through product controls, and never used to cross-contaminate accounts. Dia must not imply it has monitored a user's day or performed work when no scheduled or authorized execution occurred.

### Custom-build workflow — Have an Idea? Build It

Users describe the outcome in ordinary language, upload source files if relevant, and explain their preferences. Dia should:
1. Clarify only essential missing requirements and label assumptions.
2. Create a project with goals, scope, inputs, constraints, milestones, and deliverables.
3. Select only verified capabilities available to that user.
4. Generate an editable draft, workflow, document, spreadsheet, website, or application where supported.
5. Run deterministic checks and tests appropriate to the output.
6. Show a preview and change summary.
7. Ask permission before publishing, deploying, sending, charging, deleting, or changing external systems.
8. Deliver versioned artifacts with a completion report and known limitations.

Application generation is a staged capability, not an unlimited promise. Generated code must run outside the trusted API process in an isolated sandbox with no secrets, restricted network access, per-user isolation, time/compute limits, and artifact scanning. A generated app is not "complete" until it builds, passes defined tests, and the user reviews the preview.

## Unified experience and domain model

- One Dia4AI account and sign-in.
- One central Dia entry point, available from the Shop and each workspace.
- One project hub containing tasks, source files, notes, approvals, runs, versions, and deliverables.
- One capability registry that drives both the Shop catalogue and the tools Dia can actually execute.
- One entitlement and usage system shared by subscriptions and one-off purchases.
- Personal, learner, professional, and business workspaces with server-enforced access boundaries.

Core entities: User, Workspace, Membership, Project, Product, Capability, Agent, Tool, Workflow, Job, JobStep, Artifact, Approval, Entitlement, Payment, UsageEvent, AuditEvent.

## Product and commercial principles

- Affordability is a product requirement, not a claim of unlimited usage.
- Dia Pro is planned at NPR 500 for 30 days, providing Product Guide, Product Builder and Best Suggestion access within fair-use and provider-availability limits.
- Individual downloadable products are intended to be affordable, generally around USD 1–2 with NPR/USD display. Custom work receives a scope-based quote before payment.
- Show exact deliverables, samples, limitations, formats, delivery terms and total price before checkout. Do not charge for planned or unavailable capabilities.
- Support one-time purchases for clearly scoped Shop products where payment and delivery are automated and verified.
- Show price, included usage, file/size limits, estimated compute use, delivery scope, and any extra charge before execution.
- Use task budgets, quotas, fair-use controls, and usage alerts to prevent surprise bills and runaway agent loops.
- Offer low-cost/free entry points only when the underlying provider and infrastructure economics can support them.
- Keep internal cost and margin assumptions private; validate prices against actual Gemini usage, hosting, payment fees, support time, and refunds.

## Technical architecture — preserve the existing modular monolith

Keep the current Next.js frontend, Express/TypeScript API, Docker deployment, and VPS topology. Do not introduce microservices or replace working infrastructure without measured evidence.

Request lifecycle:
1. Authenticate user and resolve active workspace/project.
2. Classify intent: shop purchase, assistant conversation, or project/customization job.
3. Check ownership, role, capability status, entitlement, quota, and risk class.
4. Create a durable job for work that spans multiple steps.
5. Have Dia plan using Gemini through the shared server-side Gemini adapter.
6. Execute only typed, allowlisted tools with least privilege and bounded steps/time/cost.
7. Store step status, tool inputs/outputs (redacted), audit events, and artifacts.
8. Verify outputs independently where possible.
9. Pause for user approval for sensitive or external side effects.
10. Deliver artifacts and a truthful completion receipt.

Keep authentication, authorization, payment verification, billing, approvals, audit, and job state outside the model. Model output is untrusted input and never grants permission.

### Required platform layers

- Experience: Dia chat, Shop, personal assistant dashboard, project workspace, product detail/checkout, admin catalogue.
- API/control plane: auth, workspace policy, capability/product registry, entitlement and pricing policy, approvals, feature flags, audit.
- Orchestration: bounded planner, durable job runner, resumable state, retry/cancellation, verification.
- Tools: typed schemas, allowlists, permissions, timeouts, idempotency, cost budgets.
- Knowledge: private file storage, safe parsing, chunking/retrieval, source references.
- Creation runtime: isolated per-job sandbox, no inherited secrets, restricted egress, artifact-only return path.
- Persistence: transactional SQLite for current single-instance deployment; migration path to PostgreSQL only when multi-instance scale is justified.
- Operations: structured redacted logs, metrics, tracing, rate limits, backups, restore drills, CI and deployment smoke tests.

## Safety and trust rules

- Least privilege and per-tool authorization; no unrestricted shell or wildcard tool access.
- Treat prompts, uploaded files, websites, and tool results as untrusted; defend against direct/indirect prompt injection.
- Separate agent planning from deterministic execution and authorization.
- Require explicit, parameter-bound approval for payments, publishing, messaging, deletion, account changes, external integrations, and other consequential actions.
- Isolate user memory, project data, files, jobs, and sandboxes by account/workspace.
- Bound agent steps, retries, tokens, runtime, network, storage, and cost.
- Use sandboxing for generated/untrusted code; never execute it inside the API process or with production credentials.
- Maintain audit records and clear failure states. Never claim success without verifying the resulting artifact/action.
- For engineering, legal, financial, medical, safety, political/public-sector, and other high-impact work, clearly label assistance as draft/advisory and require qualified human review where appropriate.

## Delivery roadmap and time estimate

Assuming one primary developer, existing codebase/infrastructure retained, focused scope, and no major provider/payment blockers:

| Phase | Deliverable | Estimate |
|---|---|---:|
| 0 | Product direction, UI/navigation, catalogue states, data contracts, release gates | 3–5 days |
| 1 | Reliable unified Dia assistant, project/task history, workspace context, usage limits | 2–3 weeks |
| 2 | Shop product detail, verified checkout/entitlements, product-to-Dia handoff | 1–2 weeks |
| 3 | Personal assistant routines, reminders, resumable jobs, approvals and audit trail | 2–3 weeks |
| 4 | Customization workflows and artifact generation for a limited set of formats | 2–4 weeks |
| 5 | Isolated app-generation sandbox, preview, tests, export/deploy approval | 4–8 weeks |
| 6 | Security, performance, recovery, billing reconciliation, accessibility and public launch hardening | 2–3 weeks |

A coherent limited public release is realistically **6–10 weeks** after implementation starts, depending on how much of the existing foundation passes verification. The broader vision including safe application generation and reliable all-day task execution is more realistically **3–5 months** for one developer. These are planning estimates, not a promise; actual time depends on code audit, test results, provider quotas, and external credentials.

## Launch acceptance gates

Do not claim the full vision is live until:
- Shop listings map to verified capabilities and real fulfilment.
- Purchase/entitlement lifecycle is tested end to end, including failed, duplicate, expired, refunded, and disputed payments.
- Dia jobs persist across restarts and can resume, cancel, and report failures.
- Every tool has schema, authorization, limits, audit, and tests.
- Memory and files are isolated between users and workspaces.
- Daily routines run only after user configuration and show execution history.
- Generated files/apps pass deterministic validation and are previewed before delivery.
- Code execution is isolated and security-tested.
- High-impact actions require valid explicit approval.
- CI, Docker build, backup/restore, deployment, health, and public smoke tests pass.

## Research references

- Google Cloud, agentic architecture components: https://docs.cloud.google.com/architecture/choose-agentic-ai-architecture-components
- OWASP, AI Agent Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
- Use provider-neutral engineering principles for durable sessions, events, isolated execution, and human approvals; implement model intelligence through Google Gemini only.

## Current implementation truth

This document defines the product target. It does not assert that every capability is implemented. Keep current capability lifecycle states truthful and use the current architecture baseline/complete map plus passing tests to determine what can be marketed or deployed.
