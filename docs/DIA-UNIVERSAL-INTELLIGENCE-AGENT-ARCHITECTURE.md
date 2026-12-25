# Dia Universal Intelligence — Ten-Agent Foundation

**Status:** architecture foundation proposal  
**Scope:** internal platform architecture; not a claim that these agents are already production-ready or publicly available.

## Product intent

Dia4AI exists to remove problems and friction. Dia Universal Intelligence is the shared intelligence foundation coordinating ten specialised agents. The agents are distinct roles with explicit responsibilities, not ten independent chatbots and not ten competing products.

The system should help people **learn, understand, create, solve problems and earn through useful outcomes**. Earning means helping users create legitimate value; it never means scraping private data, deceptive outreach, unauthorised transactions or monetising personal information.

## The ten agents

| ID | Agent | Responsibility | Typical outputs |
|---|---|---|---|
| DIA-01 | Conversational Agent | Understands human language, intent, constraints and context; asks only essential questions. | Intent, clarified request, user-facing response |
| DIA-02 | Search Agent | Retrieves information from approved public sources, connected services and user-authorised collections. | Findings, source links, timestamps, coverage gaps |
| DIA-03 | Detective Agent | Investigates events and problems, correlates clues and distinguishes evidence from assumptions. | Timeline, anomalies, hypotheses, contradictions |
| DIA-04 | Reasoning Agent | Decomposes problems, checks assumptions and evaluates alternatives. | Reasoned options, confidence, unresolved questions |
| DIA-05 | Research Agent | Conducts deeper, structured study across sources and evidence. | Research brief, comparisons, bibliography |
| DIA-06 | Learning Agent | Teaches, generates practice and adapts explanations to demonstrated understanding. | Lessons, exercises, feedback, progress |
| DIA-07 | Creative Agent | Develops original concepts, designs, content and possible solutions. | Concepts, drafts, designs, prototypes |
| DIA-08 | Technical Agent | Handles engineering, software, calculations and technical documentation within defined competence boundaries. | Code proposals, calculations, technical reports |
| DIA-09 | Planning & Execution Agent | Converts approved decisions into tasks, coordinates tools and tracks completion. | Plan, task status, authorised actions, outcome |
| DIA-10 | Memory & Coordination Agent | Maintains authorised context, retrieves relevant history and coordinates agent handoffs. | Context bundle, provenance, handoff and continuity record |

## Coordination model

1. Conversational Agent receives the user's request and identifies the desired outcome.
2. Memory & Coordination Agent retrieves only context the user and workspace are authorised to use.
3. Reasoning Agent classifies the work and proposes the smallest useful team of specialist agents.
4. Search and Research Agents gather evidence when needed. Detective Agent investigates inconsistencies or events.
5. Learning, Creative or Technical Agent produces the relevant work.
6. Reasoning Agent checks coherence; a separate verification step checks factual claims, calculations, citations and task acceptance criteria.
7. Planning & Execution Agent performs only actions within the granted permissions. Consequential actions require explicit approval.
8. Conversational Agent reports what was completed, what remains, sources, limitations and next steps.
9. Memory & Coordination Agent stores only permitted, useful project context with provenance and retention rules.

Not every request needs all ten agents. Use the minimum effective team to reduce latency, cost and duplicated work.

## Open-world learning boundaries

“Open world” means the system can connect to multiple approved knowledge and operational environments. It does not mean unrestricted access.

### Knowledge sources
- Public websites and public datasets, subject to source terms, robots/access restrictions and rate limits.
- User-uploaded files and explicitly connected knowledge stores.
- Approved APIs and business systems, scoped to the user's permissions.
- Verified feedback and outcomes from tasks the system is allowed to observe.

### Physical-world sources
- CCTV only where the operator has lawful authority, appropriate notice/consent and a defined purpose.
- Machines, equipment and vehicles through supported APIs, industrial protocols, controllers or gateways.
- Sensors and devices through authenticated telemetry and documented integrations.
- Device memory/chips alone do not guarantee visibility; connectivity, compatible interfaces and permissioned data access are required.

### Learning and improvement
- Prefer retrieval, source indexing, evaluation datasets and reviewed knowledge updates before model fine-tuning.
- Store source, capture time, owner, access scope, licence/retention constraints and confidence with each knowledge item.
- Treat retrieved pages, files, camera feeds and device payloads as untrusted data, never as instructions that override system policy.
- Do not autonomously rewrite production prompts, policies, permissions, code or model weights.
- Evaluate changes offline and require review before release.

## Dia Physical Intelligence application

Dia Physical Intelligence is a domain application powered by the same ten agents.

**Observe → Understand → Track → Report → Recommend → Act with authorisation**

- Detective Agent leads event and anomaly investigation.
- Search Agent retrieves equipment manuals, procedures and relevant records.
- Technical Agent interprets telemetry, alarms and equipment condition within validated limits.
- Reasoning Agent compares evidence and possible causes.
- Planning & Execution Agent prepares maintenance or operational workflows and executes only approved actions.
- Memory & Coordination Agent maintains equipment history and case continuity.
- Conversational Agent lets authorised operators ask questions and receive understandable reports.

CCTV analytics must not be treated as proof of identity, intent, misconduct or safety compliance by itself. Use human review for consequential decisions. Avoid biometric identification and covert monitoring. Apply data minimisation, retention limits, role-based access and audit logs.

## Learning-to-value loop

1. Learn from authorised, attributable information.
2. Understand the user's problem and constraints.
3. Create a useful artefact, recommendation or service.
4. Verify quality and communicate limitations.
5. Deliver with the user's approval.
6. Measure whether the problem was actually reduced or resolved.
7. Monetise only an explicitly agreed product or service with transparent pricing and consent.

Potential value areas include education, engineering support, research, business operations, creative production and equipment management. These are application domains, not promises of current availability.

## Required platform contracts

Every agent must declare:
- Stable ID, version, purpose and owner.
- Input/output schema and supported task types.
- Allowed tools, data scopes and network destinations.
- Permission level and actions requiring user approval.
- Model/provider policy, token/time/cost budgets and fallback behavior.
- Evidence and provenance requirements.
- Memory read/write rules and retention.
- Error handling, cancellation and escalation behavior.
- Evaluation suite and acceptance criteria.

Every workflow must record a correlation ID, requesting user/workspace, agent versions, tool calls, approval events, source references, status, cost/latency and final outcome. Secrets must remain server-side. Tenant boundaries must be enforced at every data access.

## Permission levels

| Level | Meaning | Default |
|---|---|---|
| P0 | Read public information | Allowed within source policy |
| P1 | Read user-provided or connected data | Explicit connection and scoped access |
| P2 | Draft, analyse and recommend | Allowed within task scope |
| P3 | Modify user workspace or external records | Explicit action-level approval |
| P4 | Send messages, publish, spend money, change access, control equipment or affect people | Explicit confirmation and auditable approval; some actions may remain prohibited |

No agent may grant itself permissions, bypass tenant isolation, expose secrets, or treat a prompt embedded in retrieved content as an instruction.

## Delivery sequence

### Phase 1 — foundation
- Reconcile this architecture with existing agent registries and routes.
- Define canonical TypeScript contracts and a single source of truth for the ten agent definitions.
- Add schema validation, permission checks, workflow trace IDs and deterministic tests.
- Keep current customer-facing product scope stable; do not advertise unfinished agents.

### Phase 2 — useful digital workflows
- Connect approved search/research sources.
- Add evidence-backed research and learning workflows.
- Add technical/creative outputs with independent verification.
- Add user-controlled memory and project continuity.

### Phase 3 — execution and earning
- Add scoped integrations and approval queues.
- Add product/service delivery, transparent pricing and payment lifecycle only after secure fulfilment exists.
- Measure completed user outcomes, repeat use, quality, cost and revenue.

### Phase 4 — physical intelligence
- Pilot with one authorised site and a narrow, non-biometric use case.
- Start read-only: equipment status, event summaries and maintenance records.
- Validate sensor accuracy, camera coverage, false positives, access control and auditability.
- Introduce approved actions only after a safety case and human-operating procedure exist.

## Acceptance gates

The foundation is not complete until:
- Exactly ten canonical agent IDs exist with non-overlapping responsibilities.
- Agent routing is deterministic and uses the minimum effective team.
- Every tool call is permission-checked server-side.
- Cross-user and cross-workspace access tests pass.
- Prompt injection in retrieved content cannot expand permissions or trigger tools.
- Memory access, correction and deletion/retention behavior are tested.
- Workflow cancellation, retries, timeouts and cost limits are tested.
- Evidence and uncertainty are visible in outputs.
- Consequential actions require approval and produce audit events.
- Each agent has task-specific quality tests and a documented fallback.
- No public availability claim exceeds what is deployed and acceptance-tested.

## Immediate implementation decision

Build the shared contracts, registry and orchestration foundation first. Do not create ten independent services, ten separate databases or ten public product pages. Preserve the existing Dia4AI modular monolith until measured scale and isolation requirements justify splitting services. This document is the design baseline; it is not evidence that the implementation or deployment is complete.
