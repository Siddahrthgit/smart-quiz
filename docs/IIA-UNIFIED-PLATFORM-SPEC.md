# IIA Unified Platform — Master Product Specification

Status: implementation baseline
Repository: Siddahrthgit/smart-quiz
Working branch: feature/iia-unified-platform
Architecture rule: extend the existing Next.js + Express + TypeScript application. Do not create a parallel dashboard or replace working infrastructure. Google Gemini is the required AI provider.

## Product architecture

```text
IIA
└── Unified Dashboard
    ├── Central Tools & Launcher
    ├── Business
    │   ├── Manage
    │   ├── Billing
    │   ├── Inventory
    │   ├── Excel
    │   └── Design
    ├── Learn
    │   ├── Write
    │   ├── Draw
    │   ├── Graph
    │   ├── Notes
    │   └── Study
    ├── Workplace
    │   ├── Explore
    │   ├── Discover
    │   ├── Create
    │   ├── Share
    │   └── Collaborate
    └── Dia AI (Gemini-powered assistance)
```

## Platform-wide requirements

- One account, profile, authentication/session model and user identity across all spaces.
- One responsive dashboard with workspace switcher, global launcher/search, recent activity, notifications, profile and settings.
- Dia is available from every space and can receive explicit context from the current workspace, project and user-selected files.
- Shared user-owned projects, files, conversations and workflow records with strict server-side ownership checks.
- A capability registry is the source of truth for tools. Every capability has a stable ID, category, availability state (live, beta, planned), input contract, permission requirements, usage budget and tests.
- Never advertise a planned capability as live. Do not generate artificial service counts or imply that catalogue entries are implemented tools.
- Gemini only for model inference. Keep model access server-side, bounded by timeouts, rate limits, quotas and safe request validation.
- No arbitrary shell/code execution from model output. Tool execution must use allowlisted typed handlers. Side effects require explicit user confirmation.
- Free developer tooling and existing deployment infrastructure are preferred. Do not introduce paid services without a clear need and explicit approval.

## Workspace requirements

### Business
- Manage: business overview and operational workflows.
- Billing: invoices, expense/billing records and subscription status; distinguish product billing from IIA subscription billing.
- Inventory: item catalogue, stock movements and low-stock views.
- Excel: connect the existing spreadsheet API to the actual editor; save, version, duplicate, rename and delete must persist.
- Design: document/presentation/creative workflow entry points; show only tools that actually work.

### Learn
- Write, Draw and Graph: dedicated learning/creation tools with real save/export behavior.
- Notes: user-owned notes linked to a course, document or project.
- Study: preserve existing PDF upload, grounded document chat and quiz flows; add history, retrieval and page/source references.
- Clearly label unsupported OCR/scanned-PDF behavior rather than claiming it works.

### Workplace
- Explore and Discover: search and discover tools, projects and shared resources.
- Create: user-owned work products and project spaces.
- Share: permissioned sharing with revocation and clear visibility.
- Collaborate: workspace membership, roles, comments/activity and conflict-safe edits. Do not imply real-time collaboration until implemented.

### Dia AI
- One Gemini-powered assistant experience across the dashboard and spaces.
- Durable conversations, user-controlled history deletion and workspace context selection.
- Clear citations/sources when research or retrieved documents are used.
- Controlled task planning and tool calls with schemas, budgets, audit trail and user confirmation for side effects.
- Clear errors for missing keys, quota limits, provider failures and timeouts.

## Account, security and commercial requirements

- Profile: name, email, avatar (if supported), preferences and account deletion request.
- Settings: security/session controls, privacy, notification and appearance preferences.
- Server-side authentication and authorization on every private API route; do not rely on client-side hiding.
- Passwords hashed with a modern password hash; secrets never committed.
- Durable transactional storage and migrations. Current JSON/in-memory prototype storage is not sufficient for production multi-user use.
- Uploaded files stored privately with ownership checks; never expose private PDFs via unrestricted static URLs.
- Pro plans: publish limits only after corresponding server-side entitlements and usage metering are implemented.
- Payment provider integration, webhook signature verification, subscription lifecycle, cancellation and refunds must be tested before accepting payments.
- Email launch signup must have real validated persistence, consent, abuse protection and deletion support before claiming it collects addresses.
- Privacy, terms and refund wording must match actual implemented data/payment behavior and receive appropriate legal review before launch.

## Engineering sequence and acceptance gates

1. **Platform shell:** unify the existing /app dashboard, navigation, responsive layout, workspace switcher, launcher and Dia entry point. No duplicate dashboard.
2. **Identity:** profile and settings backed by authenticated API; session expiry/logout and account controls tested.
3. **Spaces:** connect Business, Learn and Workplace pages and their actual existing features. Remove dead links and misleading controls.
4. **Persistence:** transactional database, migrations, backups, durable projects/files/conversations and cross-user isolation tests.
5. **Dia:** Gemini adapter, durable conversation history, workspace context and safe typed tool orchestration.
6. **Capabilities:** register and implement tools one by one; tests and truthful availability labels for every tool.
7. **Commercial layer:** entitlement service, metering, billing lifecycle and verified payment webhooks.
8. **Release hardening:** accessibility/mobile checks, security tests, dependency audit, CI, Docker build, backup/restore and production smoke tests.

A phase is complete only when its code is implemented, automated tests pass, relevant UI flows are exercised, security/authorization is checked, and the production deployment is verified where deployment is required. A successful build alone is not proof that a feature works.

## Known release blockers from the initial audit

- Existing dashboard is authenticated but its navigation and workspace integration are incomplete.
- A separate study dashboard exists; avoid creating another competing dashboard.
- Profile/settings need a complete product experience.
- Business Studio's spreadsheet UI must be connected to the persistent spreadsheet API.
- Workplace is currently a hub rather than a complete collaboration system.
- Dia has a Gemini request path, but cross-space durable conversation history and controlled orchestration are incomplete.
- The capability registry contains only individually registered capabilities; implement and verify tools according to user value and architecture priorities, not an arbitrary service count.
- Current store/persistence design must be verified and upgraded to a transactional database before production multi-user claims.
- Production deployment remains blocked until the GitHub VPS private-key secret is valid and the deployment workflow passes. Never paste private keys into chat.

## Working agreement

Preserve the current stack and existing working features. Work in small reviewable commits on this feature branch, run relevant checks after each change, and open a pull request only when the branch contains a coherent tested increment. Do not merge or deploy a failing build. Do not claim completion for features that have not passed their acceptance gate.
