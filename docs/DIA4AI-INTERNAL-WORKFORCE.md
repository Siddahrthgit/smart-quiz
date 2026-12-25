# Dia4AI Internal AI Workforce — Dia Bridge

Status: backend foundation / not production-ready  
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

The typed registry is in `apps/server/src/agents/internal-workforce.registry.ts`. It defines each agent's mission, event types, responsibilities, permissions, approval boundaries and expected outputs. Routing currently creates an assignment plan; it does not execute ten independent agents.

## Implemented backend slice

- Authenticated user intake: `POST /api/bridge/cases`.
- User-scoped case history: `GET /api/bridge/cases` and `GET /api/bridge/cases/:caseId`.
- Private operations inbox API: `GET /api/bridge/operations/inbox`, restricted to exact user IDs configured in `DIA_BRIDGE_ADMIN_USER_IDS`.
- SQLite case and append-only event tables are created by versioned migration v6, not by application startup.
- Intake persists the case before bounded Gemini analysis. If Gemini is unavailable, the case remains recorded for review.
- Gemini produces a summary, priority and response draft. Drafts are not sent automatically and do not perform account, payment or external actions.
- The repository test covers migration, case creation, analysis update, event history, SQLite integrity and user-scoped reads.

Run migrations in order after taking a verified database backup and stopping application workers:

```sh
cd apps/server
npm run migrate:sqlite:v5
npm run migrate:sqlite:v6
```

The earlier migration chain (JSON-to-SQLite and v2–v4) must already have been applied. Confirm the database file selected by `SQLITE_DATA_FILE` before running either command.

## Still required before production

1. Case replies, controlled assignment and validated status transitions.
2. Durable worker-queue execution with bounded retries, timeouts and per-user budgets.
3. Admin Operations Center UI, explicit approval records and auditable human decisions.
4. User-visible case status, notifications and verified resolution handoff.
5. Privacy/retention controls, redaction, tenant-isolation and authorization tests.
6. End-to-end, load, backup/restore and failure-recovery validation on a disposable environment.
7. Termux/local verification against the actual deployment checkout and a verified database backup.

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

Track, with privacy safeguards: first response time; time to verified resolution; open, overdue and reopened cases; repeat-contact rate; onboarding completion; recurring product gaps; agent cost, latency, retries and human-approval rate. Do not fabricate metrics or expose internal customer data in public dashboards.

## Current truth

Dia Bridge has an authenticated intake and case-history backend, a restricted internal inbox API, versioned SQLite persistence and an initial repository integration test. It is not yet a complete autonomous workforce or production-ready support operation. No outbound message is sent, and human review remains necessary for consequential or uncertain cases.
