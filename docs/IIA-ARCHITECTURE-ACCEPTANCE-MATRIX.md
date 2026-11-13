# IIA Architecture Acceptance Matrix v1.0

This document converts the architecture into testable gates.

| ID | Gate | Pass condition |
|---|---|---|
| A01 | Auth | Protected endpoint rejects missing/invalid bearer token |
| A02 | Identity | Verified JWT always contains stable user id |
| A03 | Tenant | User cannot access another user's/workspace's protected object |
| A04 | Capability | Planned capability cannot execute |
| A05 | Registry | Every non-planned capability has an executable handler |
| A06 | Entitlement | Paid capability cannot execute without active entitlement unless policy explicitly allows a demo |
| A07 | Demo | Demo consumption is server-side and cannot be reset by frontend state |
| A08 | Job | Every executable job has a durable lifecycle state |
| A09 | Idempotency | Repeating the same payment callback cannot grant duplicate entitlement |
| A10 | Payment | Client-side success cannot grant entitlement |
| A11 | Audit | Payment, entitlement, job and authorization events are recorded |
| A12 | Verification | Gemini completion alone cannot mark a verified job complete |
| A13 | Retry | Transient execution failure can be retried without duplicating side effects |
| A14 | Failure | Permanent failure produces stable failed state and diagnostic correlation id |
| A15 | Artifact | Generated artifact is linked to job/project and access-controlled |
| A16 | Upload | Unsupported/oversized files are rejected before processing |
| A17 | Secrets | Provider secrets never appear in browser responses or logs |
| A18 | Rate limit | Public AI endpoints have abuse controls |
| A19 | Health | Health endpoint reports service readiness without exposing secrets |
| A20 | Build | TypeScript build passes |
| A21 | Tests | Security, registry, execution and persistence tests pass |
| A22 | Recovery | Backup and restore procedure succeeds in a clean environment |
| A23 | Deployment | Post-deploy smoke test verifies public HTTPS API |
| A24 | Billing | Refund/reversal path has a defined state transition |
| A25 | Provider | Provider callback/webhook signature/authentication is verified before fulfilment |

## Required state machines

### Job

created -> queued -> running -> waiting_approval -> completed

Allowed failure branches:
- running -> retrying -> running
- running -> failed
- waiting_approval -> cancelled
- queued -> cancelled

### Payment

creating -> pending -> completed

Failure branches:
- creating -> failed
- pending -> failed
- pending -> verification_failed

Reversal:
- completed -> reversed

### Entitlement

inactive -> active -> expired

Reversal/suspension:
- active -> suspended

## Completion rule

Do not mark architecture complete merely because the code compiles. A gate is complete only when its behavior is implemented and covered by an automated test or a documented production verification.
