# Dia Guided Solution System

Status: implementation specification; not a claim of completed functionality.
Branch: `feat/dia-guided-solution-system`

## Product promise

A customer describes an outcome in ordinary language. Dia discovers the requirements, prepares a practical plan, connects each requirement to verified Dia4AI products or scoped services, calculates a transparent budget and payment schedule, supports execution, and measures progress against agreed success criteria.

The customer buys a solution and an understandable path to the outcome—not an unexplained list of AI tools.

## Customer journey

1. **Discover** — collect the goal, current situation, location/jurisdiction when relevant, constraints, resources, timeline, budget range and desired outcome. Ask one adaptive question at a time. Do not force customers to know product names.
2. **Assess** — summarize requirements, assumptions, unknowns, risks and success criteria. Let the customer correct the summary.
3. **Plan** — produce phases, tasks, dependencies, suggested owners, target dates, required inputs, deliverables and measurable acceptance criteria.
4. **Match products** — recommend only catalogue records whose lifecycle status and fulfilment mode permit the recommendation. Classify as Needed now, Improve next or Grow later. Explain why each item is relevant and show alternatives.
5. **Quote and budget** — calculate from server-owned, current catalogue prices and a versioned quote snapshot. Separate fixed prices, estimates, custom quotes, taxes, provider fees and third-party costs. Never invent a price or present an AI estimate as a confirmed price.
6. **Approve and pay** — customer selects/deselects items, reviews the full scope, exclusions, delivery commitments, refund/support terms and total, then explicitly approves. Ready-made purchases and custom projects have distinct fulfilment and payment rules.
7. **Execute** — create a project workspace with tasks, milestones, documents, deliverables, owners, status and audit history. Dia may draft or perform only allowlisted actions. Side effects, external communications, purchases, publication, deletion and irreversible changes require explicit human approval.
8. **Monitor** — compare actual progress, spend and dates with the approved baseline. Flag blockers and risks; propose corrective actions without silently changing the approved scope or budget.
9. **Evaluate and improve** — assess completion against customer-approved acceptance criteria, capture customer feedback only after delivery, record verified outcomes and propose the next roadmap.

## Compact, mobile-first interaction

- One primary decision per screen; no endless catalogue page.
- Keep a visible progress indicator, Back action, Save/resume and persistent Dia entry point.
- Ask one question at a time; use conditional follow-ups and sensible defaults only when clearly labelled.
- Show a short summary first. Put technical detail, product contents, exclusions and terms behind expandable details.
- Allow customers to skip optional questions and continue with clearly stated assumptions.
- Do not add products automatically. The customer controls selection and approval.

## Core domain records

Use the existing application domain conventions and repository interfaces. Do not create a parallel persistence system.

- `solution_intakes`: owner/workspace, goal, answers, constraints, jurisdiction, budget range, timeline, status, timestamps.
- `solution_assessments`: intake version, requirements, assumptions, unknowns, risks and customer confirmation.
- `solution_plans`: phases, tasks, dependencies, milestones, success metrics, baseline version and status.
- `product_catalogue`: stable product ID, title, category, audience, problem solved, lifecycle status, fulfilment mode, deliverables, sample references, prerequisites, exclusions, formats, support/refund terms, price model and version.
- `quotes`: owner, project, selected line items, catalogue/price versions, custom scope, tax/fee lines, currency, total, expiry, approval state and immutable snapshot.
- `payment_schedules`: quote ID, permitted payment method, due events, amounts, provider reference and reconciliation state. Installments/milestones are offered only when the business and payment provider explicitly support them.
- `solution_projects`: approved plan/quote references, owner/workspace, status, baseline and current progress.
- `project_tasks`, `project_milestones`, `deliverables`, `approvals`, `progress_events`, `outcome_reviews`: tenant-scoped execution records and audit events.

All customer records must be tenant-scoped and authorized server-side. Store currency as ISO code and monetary values in integer minor units (or a documented decimal representation); never use floating-point arithmetic for totals. Keep quote snapshots immutable after approval; amendments create a new revision.

## Catalogue truth and recommendation policy

Lifecycle states: `planned`, `beta`, `enquiry`, `ready`, `paused`, `retired`.

- `ready`: real deliverable, verified sample, price/price model, fulfilment path, support terms and acceptance tests exist.
- `enquiry`: customer may request a scoped human-reviewed quotation; no instant purchase claim.
- `beta`: explicit limitations and eligibility; no implied production guarantee.
- `planned`: do not recommend as purchasable or executable.
- A catalogue entry is not an executable capability. A capability is available only when its registry contract, handler, permissions, budgets, audit events and acceptance tests are implemented.
- Samples must be genuine outputs or clearly labelled mock examples. No fabricated ratings, testimonials, delivery times or availability claims.
- Engineering, legal, financial and other regulated/high-impact deliverables must state professional review requirements and must not be represented as certified advice or designs.

## AI planning and execution contract

- Keep Gemini as the sole model provider, using the existing shared server-side Gemini service.
- Treat model output as an untrusted proposal. Validate it against typed schemas and authoritative catalogue/project data.
- The model may draft intake summaries, plans, task descriptions, risk lists and explanations. It cannot set authoritative prices, grant entitlements, approve quotes, confirm payments or change access controls.
- Use bounded planning: maximum steps, token/cost budget, timeouts, retries and cancellation.
- Before any side effect, show the exact action, target, inputs, expected result and risks; require explicit customer/admin approval as appropriate.
- Record actor, action, input/output references, approval, timestamps and result. Redact secrets and sensitive content from logs.
- Support resumable runs and truthful completion receipts. A proposed or generated draft is not marked completed until the relevant system action succeeds and its result is verified.

## API surface proposal

Route names must be reconciled with existing routes before implementation; reuse existing controllers/services where possible.

- `POST /api/solutions/intakes` — create an intake.
- `PATCH /api/solutions/intakes/:id` — save answers and revisions.
- `POST /api/solutions/intakes/:id/assess` — generate a structured assessment draft.
- `POST /api/solutions/intakes/:id/plan` — generate a plan draft from confirmed requirements.
- `GET /api/catalogue` — return only permitted public catalogue fields and truthful lifecycle states.
- `POST /api/solutions/:id/quote` — calculate a server-priced quote from selected catalogue IDs and custom-scope requests.
- `POST /api/quotes/:id/approve` — explicit owner approval of an immutable quote version.
- `POST /api/quotes/:id/payment-intent` — invoke an already verified provider flow; do not activate until provider lifecycle gates pass.
- `POST /api/solutions/:id/projects` — create the execution workspace from an approved plan/quote.
- `GET/PATCH /api/projects/:id/tasks` — tenant-scoped task operations.
- `POST /api/projects/:id/approvals` — record explicit approval for a proposed side effect.
- `POST /api/projects/:id/progress` — record progress evidence.
- `POST /api/projects/:id/outcome-review` — collect post-delivery feedback and outcome evidence.

All routes require authentication where customer data is involved, object-level authorization, input validation, rate limits, audit events and negative cross-tenant tests. Public catalogue reads may be unauthenticated but must not expose private data.

## Payment and commercial safeguards

- Quote totals are computed server-side from a versioned catalogue and pricing policy.
- Clearly separate confirmed prices from estimates and custom quotations.
- Display subtotal, discounts (if configured), taxes, provider fees, third-party expenses, currency, total due now, later due dates and quote expiry.
- Never invent installment plans. Offer milestones only when supported by written commercial policy and provider capabilities.
- A browser redirect is not proof of payment. Entitlements/orders are granted only after server-side provider verification and idempotent reconciliation.
- Do not enable Shop checkout or custom-service payments until durable transactional order storage, provider verification/webhooks as applicable, idempotency, refunds, cancellation, expiry, reconciliation and operational alerts pass tests.
- Preserve the existing Khalti/Pro flow; do not alter payment credentials or activate new payment paths as part of the first planning UI release.

## Delivery sequence

### Phase 0 — Reconcile and protect
- Rebase/stack against the active catalogue and SEO work only after reviewing the full dependency chain.
- Inspect current Dia UI, auth, project routes, registry, store, tests and deployment workflows.
- Preserve Next.js + Express modular monolith, Docker/VPS topology and Gemini-only policy.
- Keep production payment settings and live deployment unchanged.

### Phase 1 — Customer discovery and plan drafts
- Implement typed intake and assessment schemas, authenticated persistence and tenant isolation.
- Add compact guided intake UI with save/resume and accessible mobile behavior.
- Generate structured assessment and roadmap drafts via the shared Gemini service.
- Add schema validation, prompt-injection defenses, quotas, audit logs and unit/API/UI tests.
- No checkout or autonomous side effects.

### Phase 2 — Verified catalogue matching and quotation
- Connect to the authoritative catalogue/registry, not hard-coded model-generated products.
- Build deterministic matching rules and explainable recommendations.
- Implement server-side quote calculation and customer selection.
- Add immutable quote versions, exclusions, terms and approval.
- Keep custom work enquiry-only until fulfilment is real.

### Phase 3 — Execution workspace
- Persist project tasks, milestones, deliverable references, approvals and progress.
- Start with safe internal actions (draft document/task creation) and verified outputs.
- Add human approval for external/irreversible actions.
- Add resumability, idempotency and completion receipts.

### Phase 4 — Payments and success tracking
- Only after payment lifecycle and durable storage gates pass, connect approved quotes to supported provider flows.
- Add progress-versus-baseline, budget variance, risk alerts, delivery acceptance and post-delivery review.
- Add outcome dashboards; distinguish customer-reported results from independently verified results.

### Phase 5 — Controlled release
- Run server tests, web lint/typecheck/build, dependency audit, Docker build, API integration tests, authorization tests and mobile/browser checks.
- Verify backups/restore and operational alerts.
- Deploy to staging first; test real payment provider sandbox callbacks and reconciliation.
- Production rollout requires a separate approval and verified deployment/health checks.

## Minimum acceptance gates

1. Customer can describe a goal without knowing product terminology.
2. Dia asks only necessary follow-up questions and can save/resume.
3. Assessment and plan are schema-valid, editable drafts with assumptions visible.
4. Planned/unavailable products never appear as purchasable or executable.
5. Recommendations cite real catalogue IDs and explain relevance.
6. Customer can remove any recommended item; totals update from server-authoritative prices.
7. Estimates, custom quotes, taxes and third-party costs are visibly distinguished.
8. Quote approval is explicit, version-bound and auditable.
9. Cross-user access to intakes, quotes, projects, files and tasks is denied.
10. No side effect occurs without the required approval.
11. Payment success cannot be inferred from a browser redirect.
12. Progress and completion are backed by persisted evidence, not model assertions.
13. Negative reviews remain possible; ratings are requested only after eligible delivery.
14. Mobile workflow is usable without long scrolling.
15. No feature is marked ready until its tests, real deliverables and operational checks pass.

## Non-goals for the first release

- No claim that every industry capability is available.
- No 1,000-tool catalogue theatre.
- No AI-generated authoritative pricing or guaranteed business success.
- No automatic ad spend, outreach, publication or external purchases.
- No production payment activation or deployment as part of this specification.
- No replacement of the current modular monolith or infrastructure without measured evidence.
