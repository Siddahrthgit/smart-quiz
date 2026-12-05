# IIA Structure — Canonical Architecture

## Identity

IIA = Integrated Intelligence Agent.

Product position: **The Global AI Infrastructure Trained to Do Any Task.**

This statement is the product vision. A capability is only represented as executable when its registry status, handler, authorization, workflow, verification and acceptance tests all support that claim.

## Core rule

IIA is not a collection of disconnected AI pages. It is one controlled execution system.

User -> IIA World -> Dia -> Intent/Context -> Project/Workspace -> Capability Registry -> Agent -> Workflow -> Tool -> Authorization/Entitlement -> Durable Job -> Worker -> Gemini -> Artifact -> Verification -> Approval -> Project history -> Audit/Usage.

## 1. IIA World

The World is the customer-facing discovery and control surface.

It contains:

- Home / overview
- Dia
- Learn
- Create
- Implement
- Business
- Engineering
- Projects
- AI Tools
- Workflows
- Files / Artifacts
- Jobs / Activity
- Billing / Pro
- Support

The World must be registry-driven. It must not contain a synthetic fixed catalogue or a claim that a target number of services exists.

Every visible capability exposes its real state:

- implemented
- verified
- planned

A planned capability is a roadmap item, not an executable feature and must not create a paid execution path.

## 2. Dia

Dia is the natural-language control layer of IIA.

Dia responsibilities:

1. Understand the user's request.
2. Identify the relevant workspace and project.
3. Resolve available capabilities.
4. Build or select an execution path.
5. Apply authentication, entitlement and approval policy.
6. Create/resume durable jobs when work is multi-step.
7. Return progress and results.
8. Preserve project context.
9. Never claim completion without a persisted result and verification.

Dia is not itself the whole IIA. It is the intelligent interface/orchestrator over the IIA control plane.

## 3. Workspace and tenant boundary

Every customer operation is scoped by:

- user identity
- workspace
- project
- authorization
- entitlement

A user's project, files, jobs, artifacts, memory and audit records must not leak into another user's workspace.

## 4. Custom Projects

A Project is the durable container for real customer work.

Required project identity:

- project ID
- owner
- workspace
- name
- project type
- discipline/domain
- jurisdiction
- applicable standard
- assumptions
- status
- revision
- acceptance state
- created/updated timestamps

Project work can include:

- requirements
- instructions
- notes
- files
- artifacts
- tasks
- milestones
- dependencies
- jobs
- approvals
- revisions
- audit history
- project-specific context/memory

The key rule is that IIA must do work inside the project, not merely generate a plan and mark the project complete.

## 5. Capability control plane

The capability registry is the authoritative list of IIA capabilities.

Each executable definition binds:

- stable capability ID
- name
- category
- description
- status
- input modes
- output modes
- authentication requirement
- entitlement requirement
- human approval requirement
- agent
- workflow
- verification policy
- endpoint/handler

No capability becomes executable merely because it appears in the UI.

Current executable foundation includes:

- IIA-0001 — General AI conversation
- IIA-0012 — AI Book Builder, currently bounded short-form manuscript generation

Other registered capabilities remain planned until their handlers and acceptance tests exist.

## 6. Agent layer

Agents are constrained execution identities.

An agent definition controls:

- stable ID
- version
- purpose
- allowed tools
- maximum steps
- timeout
- approval requirement

Current agents:

- agent.dia
- agent.book

Future agents must be added through the same registry model rather than ad-hoc route logic.

## 7. Workflow layer

A workflow is the controlled sequence connecting an agent to tools and verification.

Workflow steps support:

- agent
- tool
- verification
- approval

Current workflows:

- workflow.dia.conversation.v1
- workflow.book.production.v1

A workflow must validate that an agent is authorized for every tool it invokes.

## 8. Tool layer

Tools are the smallest controlled execution primitives.

Every tool defines:

- ID
- version
- purpose
- side-effect class
- timeout
- retry policy

Gemini is accessed through the shared server-side Gemini service. IIA does not introduce OpenAI/Copilot/paid helper providers.

## 9. Authorization and entitlement

Before execution, IIA evaluates:

- authentication
- workspace access
- capability status
- entitlement
- approval requirement
- input validation
- execution limits

Commercial access model (current product direction):

- Dia Pro is planned at NPR 500 for 30 days for Product Guide, Product Builder and Best Suggestion, subject to fair-use and provider availability.
- Individual downloadable products are intended to be priced affordably, generally around USD 1–2 with NPR/USD display.
- Custom work requires a defined scope and quote before payment.
- Only released, verified products and capabilities may be sold; planned items must not be represented as ready.

The price does not imply unlimited physical compute or guaranteed provider availability.

## 10. Durable execution

Multi-step work is represented as a Job.

Job lifecycle:

created -> queued -> running -> waiting_approval -> retrying -> completed/failed/cancelled

A job carries:

- owner
- workspace
- project
- capability
- input
- correlation ID
- attempt count
- retry policy
- timestamps
- output artifact
- failure code/message

The worker claims jobs transactionally so two workers do not execute the same queued job concurrently.

## 11. Artifacts

Artifacts are the durable outputs of work.

Each artifact records:

- owner
- workspace
- project
- originating job
- kind
- name
- MIME type
- storage path
- SHA-256
- size
- revision
- verification status
- timestamps

Verification checks the stored file hash and size before an artifact can be marked verified.

## 12. Approval

Approval is an execution boundary, not a cosmetic UI button.

Human approval is required for capabilities/workflows where the risk policy demands it, including future:

- external side effects
- publishing
- payments
- destructive actions
- engineering issue-for-construction outputs

Acceptance state is server-controlled and cannot be forged through a client request.

## 13. Notes and context

Notes are first-class project/workspace context.

The target model is:

Workspace context
  -> Project context
    -> Requirements
    -> Instructions
    -> Notes
    -> Files
    -> Decisions
    -> Tasks
    -> Jobs
    -> Artifacts
    -> Approvals
    -> Audit

Dia uses the applicable context when executing a request and must keep unrelated projects separated.

## 14. Personal AI layer

Dia is intended to evolve beyond chat into a controlled personal agent.

Future durable entities include:

- personal preferences
- routines
- reminders
- schedules
- tasks
- briefings
- progress records
- authorized recurring actions
- notifications
- personal/project memory

Scheduled actions must pass the same permission, capability, entitlement and audit gates as interactive actions.

A schedule must never silently become an unrestricted background agent.

## 15. Engineering layer

Engineering is a dedicated domain inside IIA, not a marketing label.

Target project capabilities include:

- BOQ
- quantity take-off
- estimates
- tender/bidding support
- QA/QC records
- inspection/report generation
- construction documentation
- specifications review
- drawing analysis
- project progress documentation
- water-supply infrastructure workflows
- road/highway workflows
- piling/foundation workflows

Engineering outputs require explicit assumptions, source inputs, revision history and appropriate human review.

IIA must not present AI-generated engineering output as certified, approved for construction, or professionally signed unless an authorized human process provides that status.

## 16. Business layer

Business workflows use the same execution core.

Target capabilities include:

- document review
- rewrite
- proposal/report drafting
- spreadsheet analysis
- workflow analysis
- implementation planning
- customer/project delivery

Business outputs remain project artifacts with verification and approval where required.

## 17. Learning layer

Learning uses the same architecture rather than a separate AI stack.

Target capabilities include:

- PDF study assistant
- quiz generation
- flashcards
- study planning
- mock examinations
- progress analysis

StudyPDF may remain a separate product/infrastructure surface while sharing compatible architectural principles.

## 18. Payment layer

Payment must be treated as a state machine.

Current foundation:

- SQLite-backed payment orders
- Khalti fulfilment
- 30-day entitlement
- idempotent completion transaction
- compatibility for existing pending NPR 1,200 orders during the transition to NPR 500

Required production lifecycle before enabling broader payment providers:

- signed webhook verification
- event idempotency
- fulfilment reconciliation
- refund handling
- cancellation/expiry handling
- entitlement revocation
- replay safety
- payment audit trail
- production acceptance tests

Stripe remains disabled until these controls are implemented and verified.

## 19. Persistence

Production runtime uses SQLite.

Important rule:

Application state must not be rewritten as a complete in-memory snapshot for every mutation when concurrent writes are possible.

Payment mutations already use targeted transactional SQL.

The remaining general runtime store must progressively move from whole-store replacement toward repository-level SQL transactions for concurrent project/job/artifact workloads.

## 20. Audit and usage

Important execution transitions create audit events.

Usage records are tied to:

- user
- workspace
- job
- capability
- units
- unit type
- timestamp

This becomes the basis for:

- usage visibility
- fair-use enforcement
- operational debugging
- billing evidence
- security investigation

## 21. Security boundaries

IA/agent execution must be deny-by-default.

Required controls:

- authentication
- workspace ownership checks
- capability allowlisting
- tool allowlisting
- approval gates
- input limits
- timeout limits
- retry limits
- artifact path restrictions
- content hash verification
- audit events
- no raw provider credentials in clients
- no fabricated completion state

## 22. Verification model

A successful HTTP response is not sufficient to mark a workflow verified.

Verification requires:

1. Registry definition.
2. Executable handler.
3. Correct authorization.
4. Durable job state where applicable.
5. Real output artifact/result.
6. Output verification.
7. Acceptance test.
8. Production smoke test for production claims.

Only then should the registry status move to verified.

## 23. Deployment boundary

The existing VPS remains the deployment target.

Production topology:

Internet
  -> Caddy / TLS
  -> IIA web/API container
  -> SQLite + persistent uploads
  -> durable IIA worker
  -> Gemini

StudyPDF remains preserved as a separate application surface.

No second VPS or unnecessary hosting service is introduced merely to expand IIA.

## 24. Completion gate

IIA structure is considered architecturally complete when every layer has a defined owner and execution path:

World
Dia
Workspace
Project
Context/Notes
Capability
Agent
Workflow
Tool
Authorization
Entitlement
Approval
Job
Worker
Provider
Artifact
Verification
Acceptance
Audit
Usage
Billing
Notifications
Deployment
Recovery

Feature completeness is separate from structural completeness. A defined layer is not evidence that every future capability inside that layer is already implemented.

## Current reality

The repository now contains a real control-plane foundation, project/job/artifact persistence, durable worker, capability registry, agent/tool/workflow bindings, Gemini adapter path, approval state, artifact verification, audit/usage records and a registry-driven capability surface.

The remaining work is implementation and verification of individual domains, especially broader project execution, engineering workflows, personal scheduled-agent behavior, richer notes/context, payment lifecycle hardening, concurrent repository mutations, and production acceptance.

Never convert these planned components into a false "LIVE" claim until the execution and acceptance gates pass.
