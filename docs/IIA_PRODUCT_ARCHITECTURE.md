# IIA Product Architecture and Delivery Plan

## Product promise

IIA is one integrated application served from the Dia4AI website at `https://dia4ai.com`. Learners and businesses work inside the same application shell, with role-appropriate dashboards and shared tools where access is permitted. No first-party IIA feature should send users to a separate product domain.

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


## AI-first, human-controlled creation model

The core interaction across Business, Learn Space and Workplace is **AI creates the first draft; the user reviews, edits and owns the final work**. Dia should be available inside each tool with context appropriate to the active workspace.

### Standard creation flow

1. The user describes the goal in ordinary language, selects a template, or provides source material.
2. Dia asks only for essential missing details and can suggest sensible defaults clearly marked for review.
3. Dia creates an editable first draft in the correct native tool:
   - text/script → rich-text or document editor
   - spreadsheet/table → editable grid with formulas and clearly identified assumptions
   - drawing/diagram → editable canvas objects and connectors
   - graph/chart → editable chart linked to its underlying data
   - invoice/receipt → draft transaction document, never a posted or paid transaction
   - presentation/report → editable slides or document
4. The user can accept, edit, redraw, rearrange, regenerate selected parts, or discard the draft.
5. Dia provides feedback: checks, explanations, missing information, inconsistencies, improvement suggestions and optional alternative versions.
6. The user explicitly saves, exports, publishes or commits the result. Autosave may preserve drafts, but must not silently publish or execute consequential actions.

### Business examples

- "Make an invoice for these items" → Dia prepares a draft invoice with line items, totals and configurable tax assumptions; the owner checks customer details, prices, tax and numbering before issuing it.
- "Set up a small grocery shop spreadsheet" → Dia creates editable product, purchase, sales and stock sheets with explained formulas.
- "Design a promotion poster" → Dia creates an editable layout and copy; the owner changes branding, prices, dates and images.
- "Review this monthly sales data" → Dia prepares charts and a draft report, identifies anomalies and explains the calculations.
- "Create a billing workflow" → Dia proposes the steps and configuration; the owner approves before any live transaction or integration is enabled.

### Learner examples

- "Explain this topic and make notes" → Dia creates structured notes, examples and questions in an editable notebook.
- "Draw a water-cycle diagram" → Dia creates editable labeled shapes and arrows on the drawing canvas.
- "Plot this experiment data" → Dia builds an editable graph with axes, units, data points and a short interpretation.
- "Help me solve this problem" → Dia shows the method and reasoning appropriate to the learning mode; the learner can write their own solution and request feedback.
- "Make revision questions from this PDF" → Dia drafts questions with answer explanations and links them to the source where possible.

### Feedback modes

Each tool should support:
- **Review:** identify errors, missing fields, unclear writing or inconsistent values.
- **Explain:** describe how a draft, formula, diagram or result works.
- **Improve:** suggest revisions while preserving the original.
- **Compare:** show alternatives or before/after changes.
- **Teach:** guide the learner step by step rather than only giving a final answer.
- **Validate:** run deterministic checks where possible, and label AI judgments as suggestions rather than verified facts.

### Editing and provenance requirements

- AI output must remain editable in the native tool; avoid flattening diagrams or tables into images when editable objects are possible.
- Keep the user's original source and the AI-generated draft distinguishable.
- Provide undo/redo and version history for meaningful edits.
- Show formulas, assumptions, units, source references and generated assets where relevant.
- Clearly label AI-generated content and let the user regenerate only selected sections.
- Never fabricate real business facts, customer details, grades, citations or measured data. Ask for missing inputs or mark assumptions.
- For learning, support hints and feedback that help the student understand and produce their own work.
- User confirmation is required before sending messages, issuing invoices, recording payments, changing stock, publishing content, deleting data or performing other consequential actions.
- Apply workspace authorization before Dia reads private documents or writes changes. A prompt must never grant access the user does not already have.

### AI-first acceptance criteria

A tool is not AI-enabled merely because it has a chat box. It is complete when:
- Dia can create a structured draft in that tool's actual data format.
- The draft opens in an editable interface and survives save/reopen.
- The user can edit it without requiring another AI call.
- Review/feedback is grounded in the current document and its data.
- Regeneration does not silently overwrite user edits.
- Permissions, audit logs, error states and confirmation gates are tested.
- The UI distinguishes AI suggestions from deterministic calculations and verified records.

Preserve the existing Gemini-only provider constraint. Dia should call server-side tool actions with validated schemas and permission checks; never expose provider credentials or trust AI output as authorization.


### Civil engineering and CAD workspace

IIA must include a dedicated **Civil Engineering & CAD** tool collection, available according to the user's workspace permissions. It should support both AutoCAD-oriented drafting workflows and Civil 3D-oriented civil design workflows. These are planned capabilities; do not claim native DWG/DXF editing or full Autodesk application compatibility until a real engine or supported integration has been implemented and tested.

#### AutoCAD-oriented drafting
- Create and edit 2D drafting content: lines, polylines, circles, arcs, dimensions, annotations, layers and blocks.
- Generate drawing sheets, title blocks, symbols and reusable engineering templates.
- Import supported drawing files for review and extract drawing metadata where technically supported.
- Export supported formats such as DXF, PDF and image; DWG support must be explicitly validated before advertising it.
- AI can draft a first-pass plan, section, detail, dimensioning scheme or drawing annotation from a written brief and user-supplied dimensions.
- User can edit every generated object, layer, dimension and annotation in the drawing workspace.

#### Civil 3D-oriented civil engineering
- Civil survey point and coordinate data import, validation and visualization.
- Surface and contour visualization from supplied survey data.
- Alignment and profile design assistance.
- Longitudinal and cross sections, corridor concept workflows and quantity take-off support.
- Pipe network and grading design assistance where supported by the underlying geometry engine.
- Civil engineering calculations, tables, reports and drawing sheet generation.
- Templates for roads, drainage, water supply, earthworks and site development.

#### AI-first engineering workflow
- User describes the engineering task and supplies required units, coordinate system, survey data, design criteria and constraints.
- Dia generates an editable preliminary drawing/model or calculation package only where the geometry engine supports it.
- Dia checks dimensions, units, layer conventions, data completeness and configurable design criteria; it must identify assumptions and flag items requiring a qualified engineer's review.
- The engineer edits, verifies and approves the design before issue or construction use.
- Preserve source data, calculation steps, design assumptions and revisions for traceability.

#### Engineering safety and compatibility boundaries
- Do not fabricate survey points, elevations, soil parameters, loads, utility locations, code requirements or design approvals.
- Do not present AI-generated geometry or calculations as construction-ready or code-compliant without independent validation against the applicable standards and qualified professional review.
- Distinguish a native CAD file from a preview, generated DXF, PDF, SVG or image. State exactly which formats are supported.
- Autodesk AutoCAD and Civil 3D are proprietary products. Do not imply IIA contains Autodesk software, has an Autodesk partnership, or can fully replace those products. Use supported file exchange or a verified licensed integration where appropriate.
- Keep engineering project files private by default, with project-level access control and version history.

#### CAD and civil engineering acceptance criteria
- Generated geometry must be editable, dimensionally consistent and reproducible from saved source data.
- Units, coordinate reference system, scale and drawing settings must be explicit.
- Import/export round-trip tests must verify geometry and metadata preservation for each advertised format.
- Include regression tests for geometry operations and calculations, plus clear unsupported-feature errors.
- Engineering outputs require a visible review status and must never be auto-issued or auto-submitted.

## Definition of done

A feature is complete only when its UI, API, persistence, authorization, validation, error states, tests, responsive behavior and deployment checks work together. A mock card, placeholder route or local-only browser draft is not a completed production feature.

## Current implementation note

This document defines the target architecture and acceptance criteria. It does not claim that the planned billing, inventory, spreadsheet, drawing, graphing, collaboration or tenant-security features already exist. Implement and verify each phase incrementally without replacing the existing application or changing its Gemini-only provider constraint.
