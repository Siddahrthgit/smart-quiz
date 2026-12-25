# Dia4AI Internal AI Workforce — Dia Bridge

Status: implementation foundation / not yet live  
Branch: `feat/dia-bridge-internal-workforce`  
Purpose: close the operational gap between users and Dia4AI.

## Product promise

A user request must not disappear. Dia Bridge receives the request, understands the user's goal, routes it to a specialist internal agent, tracks the case, prepares a response or next action, and escalates anything it cannot safely resolve.

This is an internal company workforce. It is distinct from the user-facing agents that help customers study, create, research, build projects or use the marketplace.

## Workforce

| Agent | Owns |
|---|---|
| User Intake | Intent, urgency, routing and missing information |
| Customer Support | Verified product help and response drafts |
| Issue Triage | Reproduction steps, severity and support cases |
| Feedback Intelligence | Feedback themes and recurring user friction |
| Product Gap Analyst | Missing capabilities and acceptance criteria |
| Onboarding Guide | First-use guidance and activation blockers |
| Customer Success | Outcome checks and unresolved needs |
| Product Guidance & Sales | Matching users to verified catalogue products |
| Knowledge Curator | Help-content gaps and documentation drafts |
| Operations Coordinator | Case ownership recommendations and management reports |

The typed registry is in `apps/server/src/agents/internal-workforce.registry.ts`. It defines each agent's mission, event types, responsibilities, permissions, approval boundaries and expected outputs.

## Event routing

- New user -> Onboarding Guide.
- General user message -> User Intake and Onboarding Guide.
- Support request -> User Intake, Customer Support and Issue Triage.
- Bug report -> User Intake, Issue Triage and Product Gap Analyst.
- Feature request -> User Intake, Feedback Intelligence and Product Gap Analyst.
- Feedback -> Feedback Intelligence and Product Gap Analyst.
- Purchase question -> User Intake, Product Guidance & Sales and Customer Support.
- Unresolved case -> Customer Support, Issue Triage, Customer Success and Operations Coordinator.
- Daily review -> Feedback Intelligence, Product Gap Analyst, Knowledge Curator and Operations Coordinator.

## Required end-to-end runtime

1. Accept a user event through an authenticated, rate-limited API.
2. Resolve the authenticated user and workspace on the server; never trust client-supplied ownership IDs.
3. Persist a case with a stable ID, status, category, priority, timestamps and assigned agent plan.
4. Load only the minimum user-owned context needed for that case.
5. Run bounded Gemini agent steps through the existing server-side Gemini adapter and durable job runner.
6. Store redacted inputs/outputs, evidence, agent-step status, retry state and audit events.
7. Draft a user response and internal next action.
8. Send or execute only after policy checks; require explicit human approval for consequential actions.
9. Notify the user of receipt, progress, resolution or escalation.
10. Close only after a verifiable outcome; collect feedback and feed recurring patterns into product-gap reports.

## Case lifecycle

`received -> classified -> assigned -> investigating -> waiting_for_user | waiting_for_team | approval_required -> resolved -> closed`

Failures must be visible and retryable where safe. A case must never silently disappear or be marked resolved just because an agent produced text.

## Data model to implement

- `support_cases`: owner/workspace, category, priority, status, source, timestamps.
- `support_case_events`: append-only status and ownership history.
- `agent_runs`: case, agent, job, model, budget, status and timestamps.
- `agent_run_steps`: bounded step state, attempt, redacted input/output and error class.
- `product_signals`: deduplicated feature requests, feedback themes and evidence references.
- `approvals`: action, exact parameters, requester, approver, expiry and decision.
- `user_notifications`: delivery state and safe message content.

All user-owned records require server-enforced user/workspace scoping. Sensitive content must be redacted from operational logs.

## Permission policy

Agents may classify, summarize, search approved knowledge, draft responses, recommend actions and create internal work items when authorized.

Require human approval before:
- Sending outbound email or messages outside the product.
- Issuing refunds, credits, discounts or payment actions.
- Changing account access, identity, entitlements or user data.
- Publishing public content or changing catalogue availability/pricing.
- Deploying code, changing production systems or running database migrations.
- Making contractual, legal, financial or delivery commitments.

The model is not an authorization system. Server-side policy must validate every tool call and bind approvals to exact action parameters. Never give an agent unrestricted shell, database or external-account access.

## Operating metrics

Track, with privacy safeguards:
- First response time and time to resolution.
- Open, overdue, reopened and escalated cases.
- Resolution rate verified by outcome, not by generated text.
- Repeat-contact rate and recurring defect themes.
- Onboarding completion and first successful user outcome.
- Product gaps by impact and evidence count.
- Agent cost, latency, retries, failure rate and human-approval rate.

Do not fabricate metrics or expose internal customer data in public dashboards.

## Delivery sequence

1. Registry and routing contracts (this branch).
2. Durable support-case schema and repository with tenant-isolation tests.
3. Authenticated user intake/support APIs and case history.
4. Bounded agent-runner integration with job queue, quotas, retries and audit.
5. Admin operations inbox and human approval workflow.
6. User-facing case status, notifications and response handoff.
7. Feedback aggregation, product-gap reports and scheduled operations summaries.
8. Security, privacy, load, backup/restore and end-to-end acceptance tests.

## Implemented on this branch

- Authenticated user intake: `POST /api/bridge/cases`.
- User-scoped case history: `GET /api/bridge/cases` and `GET /api/bridge/cases/:caseId`.
- Private operations inbox: `GET /api/bridge/operations/inbox`, restricted to exact user IDs configured in `DIA_BRIDGE_ADMIN_USER_IDS`.
- Durable SQLite case and append-only event records are initialized by the Dia Bridge runtime.
- Intake creates the case before attempting bounded Gemini analysis. If Gemini is unavailable, the case remains recorded and visible rather than disappearing.
- Gemini produces a summary, priority and response draft. The draft is not automatically sent and does not perform account, payment or external actions.

Set `DIA_BRIDGE_ADMIN_USER_IDS` to a comma-separated list of internal account IDs before using the operations inbox. Do not expose this endpoint publicly as an unprotected admin dashboard.

## Remaining before production

- Replace runtime table initialization with the project's versioned migration process.
- Add case replies, assignment, status transitions, approval records and notification delivery.
- Move Gemini analysis to the durable worker queue with bounded retries and per-user budgets.
- Add admin UI, audit review, privacy/retention controls and tenant-isolation tests.
- Run the server build and end-to-end tests against a disposable SQLite database; do not enable production traffic until they pass.

## Current truth

This branch now contains a first working backend slice for Dia Bridge: authenticated intake, durable case recording, a bounded Gemini review/draft, user case history and an allowlisted internal inbox. It is not yet a complete autonomous workforce or production-ready support operation. No outbound message is sent, and human review remains necessary for consequential or uncertain cases.
