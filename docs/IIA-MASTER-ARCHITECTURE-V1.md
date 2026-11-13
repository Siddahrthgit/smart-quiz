# IIA Master Architecture v1.0

Status: ARCHITECTURE BASELINE
Date: 2026-11-13
Repository: Siddahrthgit/smart-quiz

## 1. Purpose

IIA (Integrated Intelligence Agent) is an AI work-execution platform. Its primary unit is a completed, verifiable job rather than a chat response.

The platform must support:
- Dia as the public conversational entry point.
- Capability discovery and routing.
- Authenticated workspaces and projects.
- Paid and free-demo entitlements.
- Durable jobs and workflow execution.
- Reusable agents and tools.
- Verification and human approval gates.
- Artifact delivery.
- Usage, billing, and audit records.

IIA uses Gemini through the server-side shared AI service. Provider access must never be exposed to the browser.

## 2. Architectural principles

1. Server authority: authentication, authorization, pricing, entitlement, execution and final state are server-controlled.
2. Tenant isolation: every protected resource is scoped to a user or workspace and checked server-side.
3. Outcome first: a capability is considered complete only when its output and verification state are recorded.
4. No marketing placeholders: planned capabilities must never be exposed as executable.
5. Idempotency: payment fulfilment and job transitions must be safe against retries.
6. Auditability: important state changes create immutable audit events.
7. Controlled autonomy: agents may plan and execute only within declared capability/tool permissions and approval requirements.
8. Provider abstraction: application code calls the shared Gemini service, not provider SDKs directly.
9. Human responsibility: IIA does not certify engineering safety, legal compliance, financial decisions, or other regulated outcomes.
10. Recoverability: failed jobs and deployments must be diagnosable and recoverable.

## 3. System layers

### Experience layer
- Public landing
- Dia
- Service catalogue
- Login/signup
- Personal workspace
- Business workspace
- Projects
- Job history
- Billing

### API layer
- Authentication
- Dia
- Capabilities
- Jobs
- Workflows
- Projects/workspaces
- Documents/artifacts
- Payments
- Entitlements
- Usage
- Audit
- Health/observability

### Control plane
- Capability registry
- Agent registry
- Tool registry
- Workflow definitions
- Pricing/entitlement policy
- Authorization policy
- Feature flags
- Safety/approval policy

### Execution plane
- Job creation
- Planner
- Workflow executor
- Tool executor
- Gemini calls
- Verification
- Retry/failure handling
- Artifact generation

### Persistence layer
Canonical relational data:
- users
- organizations
- memberships
- projects
- capabilities
- agents
- tools
- workflows
- jobs
- job_steps
- artifacts
- entitlements
- payments
- usage_events
- audit_events

Files/blobs:
- uploaded source documents
- generated reports
- spreadsheets
- other job artifacts

## 4. Core request lifecycle

```
User request
  -> Dia / workspace API
  -> classify request
  -> select capability
  -> validate authorization
  -> validate entitlement
  -> create job
  -> generate execution plan
  -> execute permitted steps
  -> verify outputs
  -> human approval when required
  -> finalize artifact
  -> deliver result
  -> record usage + audit
```

Chat responses and executable jobs are separate concepts.

## 5. Core domain model

### User
Identity and authentication subject.

### Organization
Business/customer boundary.

### Membership
Links user to organization with role:
- owner
- admin
- member
- viewer

### Workspace
Execution context for a user or organization.

### Project
Logical container for related work and artifacts.

### Capability
A customer-visible unit of work.

Required fields:
- id
- name
- description
- category
- lifecycle status
- pricing policy
- authentication requirement
- approval requirement
- input schema
- output schema
- handler/agent reference

### Agent
A reusable reasoning/execution role. An agent is not a capability by itself.

Examples:
- Tender Intelligence Agent
- BOQ Analyst
- QA/QC Assistant
- Proposal Agent
- Research Agent

### Tool
A bounded operation an agent may call.

Examples:
- PDF extraction
- spreadsheet parser
- calculator
- document generator
- source retriever

### Workflow
Ordered or conditional graph of agent/tool steps.

### Job
A customer-requested execution instance.

Lifecycle:
- created
- queued
- running
- waiting_approval
- retrying
- completed
- failed
- cancelled
- refunded

### Job step
One executable unit inside a job.

### Artifact
A source or generated file/result belonging to a job/project.

### Entitlement
Server-side permission to use a capability or plan.

### Payment
Provider transaction state.

### Usage event
Billable or metered consumption.

### Audit event
Immutable record of security, billing, execution or administrative state changes.

## 6. Agent/tool contract

Agents must declare:
- agent id
- version
- allowed tools
- input contract
- output contract
- max steps
- timeout
- approval policy
- verification policy

Tools must declare:
- tool id
- version
- input schema
- output schema
- side-effect class
- authentication requirement
- timeout
- retry policy

No agent may dynamically invoke an undeclared tool.

## 7. Controlled autonomy

Autonomy levels:

L0: response only
L1: plan + execute read-only tools
L2: execute reversible actions
L3: execute external side effects with explicit user approval
L4: high-impact/regulated action; IIA prepares work but requires qualified human execution/approval

Construction, legal, financial and safety-sensitive outputs remain advisory unless reviewed by an appropriately qualified human.

## 8. Verification

Every executable capability declares a verification strategy.

Verification can include:
- schema validation
- required-field checks
- source-grounding checks
- arithmetic checks
- consistency checks
- duplicate detection
- user approval

A job must not be marked completed solely because Gemini returned text.

## 9. Billing architecture

```
Checkout
 -> provider
 -> verified callback/webhook
 -> payment record
 -> entitlement grant
 -> usage authorization
 -> execution
 -> usage event
```

Rules:
- Provider callbacks must be verified.
- Fulfilment must be idempotent.
- Client-supplied payment success is never sufficient.
- Entitlement must be derived from verified server state.
- Refund/reversal must revoke or adjust entitlement/usage according to policy.

## 10. Free Dia + one-time demo policy

Dia remains free.

A capability may expose a first-use demonstration only through a server-side entitlement rule:
- identify user/session
- check demo consumption
- reserve/consume demo atomically
- execute capability
- record result

Frontend flags are not security controls.

## 11. Authorization

Protected request evaluation:

```
authenticate user
 -> resolve workspace/org
 -> resolve project/resource
 -> verify membership/role
 -> verify capability permission
 -> verify entitlement
 -> execute
```

Object IDs supplied by clients must never be treated as authorization proof.

## 12. Data isolation

Every protected object must have an owner/workspace/org scope.

Cross-tenant access tests are mandatory for:
- documents
- spreadsheets
- projects
- jobs
- artifacts
- billing records
- analytics
- admin endpoints

## 13. Failure model

Transient failure:
- retry with bounded backoff
- preserve job state
- avoid duplicate side effects

Permanent failure:
- mark failed
- preserve diagnostic event
- provide user-safe explanation
- apply refund policy when applicable

Unknown execution state:
- reconcile before retrying payment or side-effectful actions

## 14. Observability

Required correlation identifiers:
- requestId
- userId
- workspaceId
- projectId
- jobId
- stepId
- paymentId

Never log:
- passwords
- JWTs
- API keys
- payment secrets
- raw sensitive documents unless explicitly configured for secure audit storage

## 15. Security baseline

Required:
- HTTPS
- strong JWT secret
- password hashing
- rate limiting
- input validation
- upload size/type limits
- tenant authorization
- secret management
- dependency audit
- webhook verification
- least privilege
- secure error responses

## 16. Persistence strategy

The existing JSON stores are acceptable only as a transitional single-process development state.

Production target:
- transactional relational database for canonical state
- object storage or durable filesystem for artifacts
- explicit migrations
- indexes for tenant/job/payment lookups
- backup and restore procedure

The application must not claim horizontal-safe concurrency while JSON persistence remains active.

## 17. Deployment

Current deployment target:
- Dockerized IIA server
- Caddy TLS/reverse proxy
- VPS
- GitHub Actions CI/deploy

Production deployment requirements:
- build passes
- tests pass
- health endpoint passes
- migration status known
- backup available
- rollback image/commit identifiable
- smoke test passes after deploy

## 18. Capability registry policy

The registry target of 1,000 is a catalogue goal, not a claim that 1,000 executable services exist.

Status meanings:
- planned: catalogue/roadmap only
- implemented: handler exists
- verified: acceptance tests demonstrate required behavior

Only implemented/verified capabilities may have executable routes.

## 19. First commercial execution stack

Recommended first domain:
Construction Intelligence.

Initial capability family:
- Tender Intelligence
- BOQ Analysis
- Proposal/RFP Analysis
- QA/QC Document Assistant
- Contract Review
- Site Report Generator
- Quantity/Cost Analysis

These should reuse the same job/agent/tool/verification runtime.

## 20. Definition of architectural completion

IIA architecture v1 is complete when:
- all core domain entities are defined
- authorization boundaries are explicit
- job lifecycle is durable
- capability/agent/tool contracts are explicit
- billing and entitlement state machines are explicit
- verification gates exist
- audit model exists
- failure/retry semantics exist
- persistence is transaction-safe for production
- tenant isolation has automated tests
- deployment/recovery is documented and tested
- no planned capability is presented as executable

Feature count is not a completion criterion.

## 21. Non-goals

IIA v1 does not promise:
- autonomous replacement of licensed professionals
- guaranteed legal/financial/engineering correctness
- unrestricted autonomous external actions
- 1,000 live tools at launch
- unlimited compute or unlimited API usage

## 22. Canonical architecture statement

IIA is a controlled AI work-execution platform in which Dia is the entry point, capabilities define customer outcomes, agents plan and reason, tools perform bounded operations, workflows coordinate execution, verification validates results, humans approve consequential actions, and billing/entitlement/audit systems govern access and accountability.
