# IIA Architecture Map

## Runtime layers

1. Web/API layer
   - Express server
   - authentication
   - rate limits
   - security headers
   - CORS policy
2. Capability layer
   - capability registry
   - authentication/entitlement policy
   - executable versus planned status
3. Control plane
   - agents
   - tools
   - workflows
   - bounded steps and timeouts
4. Execution layer
   - synchronous capability execution
   - durable SQLite-backed project jobs
   - retry and worker claiming
5. AI provider layer
   - shared Gemini service
   - provider credentials remain server-side
6. Persistence layer
   - SQLite production backend
   - versioned migration
   - integrity and recovery procedures
7. Project layer
   - projects
   - jobs
   - artifacts
   - verification
   - approval
   - audit
   - usage
8. Commercial layer
   - Khalti payment ledger
   - entitlement checks
   - business offers
   - payment verification boundary
9. Artifact layer
   - generated file metadata
   - SHA-256 verification
   - controlled download paths
10. Deployment layer
   - Docker
   - persistent volumes
   - Caddy/VPS topology
   - controlled migration and rollback runbook

## Capability contract

Every implemented capability must declare:

- stable IIA ID
- category
- input/output modes
- authentication policy
- entitlement policy
- human-approval policy
- agent binding
- workflow binding
- verification policy
- executable handler
- regression/acceptance coverage

Planned capabilities are roadmap entries only and must not expose executable endpoints.

## Current executable capabilities

- IIA-0001 General AI conversation
- IIA-0012 AI Book Builder

The registry target of 1,000 capabilities is a product roadmap target, not a claim that 1,000 implementations currently exist.

## AI Book Builder

Book Builder uses the same architecture as other IIA capabilities:

User specification -> authenticated entitlement -> capability -> book agent -> Gemini tool -> bounded workflow -> durable job -> generated artifact -> SHA-256 verification -> audit/usage.

Book inputs are bounded for chapter count and manuscript size. The generated content is treated as AI-generated work and must not be presented as professional certification, guaranteed factual correctness, or automatically sourced scholarship.

## Engineering expansion path

The architecture is ready to add:

- BOQ and quantity estimation
- cost/estimate reports
- QA/QC inspection packs
- project specifications
- method statements
- site checklists
- engineering document review
- drawing/document analysis
- construction project reporting

These must become executable capabilities only after their handlers, artifact generation, verification and tests exist.

## Non-completion conditions

IIA must not be declared fully production-complete while any of these remain unresolved:

- payment lifecycle lacks provider verification/idempotency
- SQLite mutations rely on unsafe whole-snapshot replacement
- live VPS migration is unverified
- executable capability lacks acceptance coverage
- an advertised product capability is only a roadmap placeholder
- external-provider or infrastructure behavior has not been verified in production
