# IIA Engineering Roles and Controlled Autonomy

## Status

These are role profiles inside the existing modular monolith, not eight separate AI models. They share the existing Gemini provider. The assignment API currently returns a deterministic work plan; it does not claim that roles have autonomously executed tasks.

## Permanent roles

1. **Dia — Chief Intelligence Officer:** coordinate requests, delegate specialists, track dependencies, and report evidence-backed outcomes.
2. **System Auditor:** architecture inspection, root-cause analysis, and defect prioritization.
3. **Software Engineer:** scoped frontend/backend implementation on isolated branches.
4. **DevOps & CI/CD Engineer:** CI, Docker, VPS deployment configuration, and health checks.
5. **Security Engineer:** authentication, authorization, secrets, dependencies, and security review.
6. **QA & Testing Engineer:** independent reproduction, regression, integration, and acceptance tests.
7. **Database Engineer:** schema, migration, backup, restore, and integrity design.
8. **Release Manager:** release evidence, rollback readiness, and production verification.

## Task routing

Supported task types: `general`, `audit`, `backend`, `frontend`, `ci`, `deployment`, `security`, `database`, `testing`, and `release`.

## Permission boundaries

- Inspection and diagnosis are read-only.
- Code edits are scoped to isolated branches.
- Tests can run automatically; QA must be independent of implementation.
- Merge, production deployment, database migrations, and secret management require explicit human approval.
- Model output, task descriptions, repository content, and retrieved documents are untrusted input.
- Never expose secret values in logs or responses. Never execute arbitrary model-generated shell commands.

## API

- `GET /api/agents/roles`: role definitions and permission categories.
- `POST /api/agents/assign`: authenticated; accepts `{ "taskType": "ci", "task": "..." }`; returns a planning-only assignment.

## Next integration phase

Connect assignments to durable IIA jobs only after job schemas support validated task types, role snapshots, audit events, idempotency, cancellation, bounded retries, and explicit approval records. Tool execution remains behind the existing capability allowlist.
