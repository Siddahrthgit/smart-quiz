# Dia4AI — Main Product Vision

Status: product direction and implementation blueprint
Brand/domain: Dia4AI — https://dia4ai.com
Core assistant: Dia
Codebase: existing IIA modular monolith (Next.js + Express/TypeScript)
Model policy: Google Gemini only; provider credentials stay server-side

## Product promise

Dia4AI is one affordable AI ecosystem that helps people find ready-made solutions, get ongoing assistance with everyday work, and customize or create tools and applications around their own requirements.

The product is one account, one Dia assistant, one project/workspace system, one capability catalogue, and one usage and billing foundation. It has exactly two primary customer pathways: Explore Our Collection for ready-made products and Have an Idea? Build It for custom outcomes. Dia is the integrated assistant available throughout both pathways. Specialist agents and capabilities are supporting infrastructure, not a third customer pathway.

**Positioning:** One AI. Every Possibility.
**Customer promise:** Buy it. Use it. Customize it. Build it.

## The two primary customer pathways

### 1. Explore Our Collection — ready-made products

A discoverable catalogue of available AI products, templates, workflows, documents, apps and specialized resources.

Customer journey:
1. Browse and search by goal, audience, category, price and availability.
2. Preview genuine examples, contents, scope, required inputs, output formats, limitations and delivery method.
3. See the complete price and terms before deciding.
4. Purchase only when the product handler, delivery path, payment verification, entitlement and support process are tested and enabled.
5. Open the purchased product in the Dia workspace and use Dia for guidance and supported customization.

Catalogue states are mandatory: available, beta, planned and disabled. A listing is purchasable only when its handler, delivery path, price, entitlement and support process are verified. Never represent a planned feature as a ready-made working product.

### 2. Have an Idea? Build It. — custom work and solutions

A guided path for users whose goal is not already met by an available catalogue product.

Customer journey:
1. Describe the desired outcome in ordinary language.
2. Dia clarifies the goal, field, requirements, constraints, budget range and timeline.
3. Dia checks the live capability registry and available catalogue, clearly distinguishing existing functionality from planned work.
4. Dia prepares a scope, dependencies, deliverables, acceptance criteria, risks and a transparent quote.
5. The customer reviews and explicitly approves the scope and price before any payment or consequential execution.
6. Approved work is performed through authorized capabilities and tools, with progress, checkpoints and human approvals where required.
7. Outputs are tested against acceptance criteria, reviewed, versioned and delivered with limitations disclosed.

If no existing capability fits, Dia must propose a custom scope without inventing availability or claiming that unimplemented work is ready.

### Dia — the integrated assistant throughout both pathways

Dia is not a third customer pathway or a separate disconnected product. Dia is available throughout the collection, product workspace, project, custom-build flow and supported work areas. Dia helps users understand products, plan tasks, use purchased products, coordinate eligible specialist capabilities, preserve project context and review delivered work.

### Specialist capabilities — supporting infrastructure

Specialist agents and capability workflows may support Dia across engineering, education, business, research, writing, software, productivity, design and marketing. Their directory is a supporting discovery and transparency surface, not a competing primary pathway. It must be driven by the live capability registry and show implemented, verified and planned states honestly. A planned entry is not executable; an implemented entry is not marketed as verified until its acceptance checks pass. Dia may route a task only after server-side authorization, entitlement, quota and policy checks.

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
