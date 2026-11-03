# IIA Privacy and Security Baseline

## Security objective

Protect learner records, business/customer records, uploaded documents, credentials and AI prompts against unauthorized access, cross-account leakage, abuse and accidental disclosure. Security controls must be enforced by the server and verified by automated tests. A UI label or an unguessable ID is never an authorization control.

This document is a delivery baseline, not a certification or a claim that every control is already implemented.

## Data classification and defaults

- Public: published marketing pages and explicitly published Workplace assets.
- Private account data: profile, settings, notes, learning progress, quiz attempts and personal uploads.
- Confidential business data: tenant records, invoices, inventory, customer/supplier details, financial reports and business documents.
- Restricted secrets: passwords, JWT/signing secrets, Gemini and payment provider keys, deployment keys and database credentials.

All new user content is private by default. Public sharing requires an explicit action, audience, permission summary and revocation path. Never index private content in public search or Workplace.

## Mandatory controls

### Identity and sessions
- Store passwords only as adaptive password hashes; use Argon2id where practical or bcrypt with a cost factor benchmarked for production.
- Add email verification, secure password reset, login throttling, generic credential errors and session/device management.
- Prefer short-lived access tokens and rotating, revocable refresh sessions. If browser cookies are used, set Secure, HttpOnly and SameSite appropriately and add CSRF protection.
- Do not persist long-lived bearer tokens in localStorage. Migrate existing clients safely and invalidate legacy sessions after a documented transition.
- Add MFA for administrators and business owners; offer MFA to all users.
- Never allow public signup to select or self-assign admin privileges.

### Authorization and tenant isolation
- Derive user identity and role from verified server-side session data, never request-body role, tenant or owner IDs.
- Check authorization on every read, create, update, delete, download, export, search and AI tool action.
- Scope every business query by a verified tenant membership and permission. Reject cross-tenant IDs even if they are valid.
- Add explicit ownership checks for learner content and uploaded files.
- Use deny-by-default authorization and test both allowed and denied paths.

### Data privacy and AI processing
- Publish a plain-language privacy notice that identifies data collected, purposes, retention, processors, international transfers, user rights and contact route.
- Minimize collection. Do not log passwords, authorization headers, full prompts, uploaded content, payment data or document text.
- Tell users before sending content to Gemini or another configured processor; send only the minimum required context. Never send unrelated account or tenant data.
- Provide account export and deletion workflows, retention schedules and backup expiry. Deletion must cover derived indexes and queued work where applicable.
- Separate analytics from product content. Use aggregate, privacy-preserving metrics and a documented retention period.
- Do not use private customer content for model training unless a separate, informed opt-in is obtained.

### Application and API security
- Validate request schemas, lengths, types and content at every API boundary; reject unknown fields for sensitive operations.
- Apply route-specific rate limits to authentication, password reset, uploads, AI generation, search and checkout. Use a shared store if running multiple instances.
- Restrict CORS to explicit trusted origins; do not enable credentialed wildcard CORS.
- Enforce HTTPS, HSTS, secure response headers, request size limits, timeouts and safe error responses.
- Prevent XSS with context-safe rendering and a tested Content Security Policy on HTML responses. Never render untrusted HTML without sanitization.
- Prevent CSRF if cookie-based authentication is introduced. Use parameterized database operations and protect against NoSQL/operator injection.
- Use idempotency keys and server-side payment verification for payment and financial actions.
- Treat uploaded files as hostile: verify signatures and file types, enforce size/page limits, store outside public web roots, randomize storage names, malware-scan where available, isolate parsers and authorize every download.
- Keep dependencies patched; run lockfile-based audits, secret scanning, static analysis and tests in CI.

### Operations
- Keep production secrets out of source control, images, logs and client bundles. Rotate exposed or suspected secrets immediately.
- Run containers as non-root, use least-privilege filesystem/network access, pin base images where feasible and keep the host patched.
- Restrict database and admin access to private networks or authenticated operator paths. Back up encrypted data and test restores.
- Record security audit events for sign-in/session changes, role and membership changes, exports, sharing, payment state and destructive actions. Do not put sensitive content in audit logs.
- Define incident response: contain, preserve evidence, assess affected users/data, rotate credentials, notify affected parties as legally required and document remediation.

## Current implementation observations (from repository inspection)

- The Express API already requires a production JWT secret of at least 32 bytes, uses authentication rate limiting, caps JSON bodies at 1 MB and limits PDF uploads to 10 MB.
- The API now adds baseline security response headers, disables the Express fingerprint header, sets configurable trusted-proxy hops, supports explicit CORS origin allowlists and applies HTTP server timeouts.
- The current authentication implementation issues seven-day JWT bearer tokens and the available auth controller does not yet implement email verification, password reset, MFA, refresh-token rotation or session revocation.
- Uploaded PDFs are stored on disk and parsed/OCR-processed. Malware scanning, encrypted-at-rest file storage, retention/deletion lifecycle and a complete authorized download lifecycle still need verification/implementation.
- The current product architecture does not yet demonstrate complete role/tenant authorization across every resource route. This must be treated as a release blocker before business/customer data is stored.
- A privacy policy, user data export/deletion workflow, consent controls for AI processing and a formal retention schedule still need implementation.
- API response headers do not replace a tested Content Security Policy for the Next.js HTML application. Configure and test frontend security headers separately.

## Release gates

Do not call IIA production-ready for confidential business data until all are true:

1. Automated tests prove cross-user and cross-tenant reads/writes/downloads are denied.
2. Session expiry, logout/revocation, password reset and MFA behavior are tested.
3. Every sensitive API route has schema validation, authorization and abuse controls.
4. Upload parsing is isolated and file access is private and owner/tenant-authorized.
5. AI data flows, subprocessors, retention and deletion are disclosed and implemented.
6. Frontend CSP and browser security headers are tested without breaking required assets.
7. Dependency, secret and static security scans pass; critical/high findings are resolved or explicitly risk-accepted.
8. Encrypted backups and a restore drill are verified.
9. Incident response and security contact procedures are documented.

Never describe the product as "100% secure". State the controls implemented, the date tested and the remaining risks.
