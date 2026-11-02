# IIA Product Architecture and Delivery Plan

## Product promise

IIA is one integrated application at `https://integratedia.duckdns.org`. Learners and businesses work inside the same application shell, with role-appropriate dashboards and shared tools where access is permitted. No first-party IIA feature should send users to a separate product domain.

## Three spaces

### IIA Business
A role-protected operating workspace for small businesses and teams:
- Spreadsheet and calculation workspace
- Billing, invoices, receipts and point of sale
- Inventory, stock movements and low-stock alerts
- Customer and supplier records
- Income, expenses, cashbook and reports
- Document creation, presentations and design templates
- Business projects and workflow automation

Business records must be tenant-scoped. Every read and write must be authorized on the server using the authenticated user's business membership. Never rely on hidden navigation or client-side role checks for security.

### IIA Learn Space
A personal learning and creation environment:
- Notes and notebooks with autosave and version history
- Drawing canvas and reusable diagram templates
- Graphs, charts, tables and mathematical expressions
- PDF reading, annotation and study material organization
- Quizzes, revision and learning progress
- Export to common document/image formats

Student work is private by default. Sharing is an explicit action with a clear audience and permission.

### IIA Workplace
A discovery and collaboration space:
- Explore IIA tools, examples and guided workflows
- Browse and reuse published templates
- Create projects and share selected outputs
- Collaborate through explicit invitations and permissions
- Report, moderate and remove inappropriate public content

Workplace is not a back door into private learner or business data. Only explicitly published assets are discoverable.

## Shared platform services

Build reusable capabilities once and reuse them in all spaces:
1. Account identity, roles and organization membership.
2. Tool registry with stable IDs, categories, availability state and required permissions.
3. Document/file storage with ownership, tenant scope, versioning and retention.
4. Spreadsheet/data-grid engine.
5. Drawing/diagram canvas and template format.
6. Chart/graph engine.
7. Export/import pipeline.
8. Search and project organization.
9. Dia assistant integration through the existing Gemini-only server integration.
10. Audit events for sensitive business actions and sharing.

## Account model

- `learner`: personal Learn Space and permitted Workplace access.
- `business_owner`: owns a business tenant and can manage its members and settings.
- `business_member`: permissions are granted within a business tenant.
- `admin`: platform operations only; never implicitly granted to ordinary accounts.

A user may eventually belong to more than one workspace. The active workspace context must be explicit. Do not infer business access from a client-supplied role field.

## Data and security rules

- Enforce authorization in API middleware/controllers for every resource operation.
- Scope business queries by authenticated tenant membership on the server.
- Validate ownership and permission on downloads, exports, shares and deletes.
- Keep private assets private by default; use unguessable IDs as identifiers, not as authorization.
- Validate uploads by size, MIME/type signature and allowed extension; scan where supported.
- Record audit events for invoices, billing changes, stock changes, exports and sharing.
- Never expose secrets or provider keys to browser code.
- Preserve Gemini-only model/provider policy for Dia.
- Use same-origin internal routes for all first-party IIA navigation.

## Tool lifecycle states

Every tool must declare one of:
- `available`: implemented, permission-checked, tested and usable.
- `beta`: usable with documented limitations.
- `planned`: visible in the roadmap/catalogue but not presented as working.
- `disabled`: intentionally unavailable.

A route existing is not proof that its tool is implemented. Dashboard CTAs must reflect the registry state and must not promise unavailable functions.

## Delivery sequence and acceptance criteria

### Phase 0 — Product shell and dashboard
- Preserve the supplied black-and-gold visual direction.
- One same-origin application shell.
- Learner and business dashboard entry points.
- Responsive navigation and clear active workspace.
- No external first-party product-host links.

### Phase 1 — Identity, roles and tenant security
- Persist account type and business membership.
- Migrate existing accounts safely; do not silently assign business privileges.
- Role-aware login/signup redirects.
- Server-side authorization tests for cross-user and cross-tenant access.
- Account/workspace switching with explicit active context.

### Phase 2 — Shared tool foundation
- Tool registry and permission model.
- Durable user/tenant document storage.
- Reusable spreadsheet, notes, drawing and chart foundations.
- Autosave, reopen, versioning and export tests.

### Phase 3 — Business MVP
- Billing/invoice creation and printable/exportable receipts.
- Product catalogue and inventory movements.
- Customer records and sales ledger.
- Basic income/expense tracking and reports.
- Correct currency, tax and invoice numbering configuration per business.
- Transactional consistency and audit trail tests.

### Phase 4 — Learn Space MVP
- Notebooks, rich text notes and autosave.
- Drawing/diagram canvas with templates.
- Graphs and tables.
- PDF study workflow and quizzes.
- Export and private-by-default sharing.

### Phase 5 — Workplace
- Public/private template catalogue.
- Publish/unpublish controls and moderation.
- Project sharing and invitation-based collaboration.
- Abuse reporting and auditability.

### Phase 6 — Dia and automation
- Gemini-only Dia context adapters for each workspace.
- User confirmation before external or destructive actions.
- Tool-specific validation and action logs.
- Quotas, rate limits, error handling and observability.

## Definition of done

A feature is complete only when its UI, API, persistence, authorization, validation, error states, tests, responsive behavior and deployment checks work together. A mock card, placeholder route or local-only browser draft is not a completed production feature.

## Current implementation note

This document defines the target architecture and acceptance criteria. It does not claim that the planned billing, inventory, spreadsheet, drawing, graphing, collaboration or tenant-security features already exist. Implement and verify each phase incrementally without replacing the existing application or changing its Gemini-only provider constraint.
