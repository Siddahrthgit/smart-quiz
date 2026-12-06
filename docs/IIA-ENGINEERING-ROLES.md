# IIA Engineering Roles and Controlled Autonomy

## Status

These are role profiles inside the existing modular monolith, not eight separate AI models. They share the existing Gemini provider. The role workflow now runs as a durable job on the existing SQLite worker. Gemini performs specialist analysis in sequence and an independent QA prompt reviews the findings. This is controlled AI analysis, not an autonomous software agent with repository or shell access.

## Permanent roles

1. **Dia — Chief Intelligence Officer:** coordinate requests, delegate specialists, track dependencies, and report evidence-backed outcomes.
2. **System Auditor:** architecture inspection, root-cause analysis, and defect prioritization.
3. **Software Engineer:** implementation analysis, API review, and scoped code-change recommendations.
4. **DevOps & CI/CD Engineer:** CI diagnosis, Docker/deployment analysis, and health-check recommendations.
5. **Security Engineer:** authentication, authorization, secrets, dependencies, and security review.
6. **QA & Testing Engineer:** independent review, test design, regression scenarios, and acceptance criteria; it does not execute tests.
7. **Database Engineer:** schema, migration, backup, restore, and integrity design.
8. **Release Manager:** release evidence, rollback readiness, and production verification.

## Task routing

Supported task types: `general`, `audit`, `backend`, `frontend`, `ci`, `deployment`, `security`, `database`, `testing`, and `release`.

## Permission boundaries

- The current role workflow can inspect supplied context, diagnose issues, and propose changes only.
- Repository edits, shell execution, test execution, branch creation, pull-request creation, and external tool calls are not implemented in this workflow.
- The independent QA role reviews specialist reports and defines tests; it does not run them or prove that code works.
- Merge, production deployment, database migrations, and secret management are not available to the agent and require explicit human approval in any future tool integration.
- Model output, task descriptions, repository content, and retrieved documents are untrusted input.
- Never expose secret values in logs or responses. Never execute arbitrary model-generated shell commands.

## API

- `GET /api/agents/roles`: role definitions and permission categories.
- `POST /api/agents/assign`: authenticated; accepts `{ "taskType": "ci", "task": "..." }`; returns a role assignment plan.\n- `POST /api/agents/workflows`: authenticated and requires an active IIA entitlement; accepts `{ "projectId": "...", "taskType": "ci", "task": "..." }`; creates a durable `IIA-0090` job in the existing SQLite queue.\n- `GET /api/agents/workflows/:jobId/steps`: returns persisted specialist and independent-QA step statuses for the authenticated job owner.

## Next integration phase

Implement a policy-enforced tool runner for isolated branch edits and reproducible tests, with validated schemas, role snapshots, audit events, idempotency, cancellation, bounded retries, lease fencing, and approval checkpoints. Do not enable repository writes, shell commands, merges, deployments, migrations, or secret access until the corresponding authorization and verification tests pass.
