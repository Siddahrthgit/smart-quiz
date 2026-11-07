# IIA Engineering & Custom Project Marketplace

**Status:** Product and implementation contract  
**Applies to:** `feature/iia-unified-platform`  
**AI provider:** Gemini only  
**Deployment:** Existing IIA application; no separate app or service is implied.

## 1. Product promise

IIA offers two ways to obtain a project:

1. **Ready-made project packages:** browse, preview and purchase a complete sample/reference project.
2. **Custom project development:** submit an idea or requirement from any engineering discipline or another professional field; IIA analyses it, scopes it, proposes a price and delivery plan, and develops it after customer approval.

Every delivered project can have a dedicated project workspace and project-scoped Dia assistant. Dia is one central assistant engine, not a separate model deployed for each project.

A catalogue listing, proposal, generated draft or AI response is not evidence of a technically validated or construction-ready deliverable.

## 2. Marketplace scope

The catalogue is extensible and must not be restricted to a fixed list. Initial discipline taxonomy:

- Civil, structural, geotechnical, transportation, water resources and surveying
- Mechanical, HVAC, refrigeration and manufacturing
- Electrical, power, electronics, instrumentation and control
- MEP: mechanical/HVAC, electrical, plumbing/public health and fire protection
- Chemical, process, petroleum and materials
- Computer, software, communications, robotics and automation
- Environmental, energy, renewable energy and sustainability
- Agricultural, biomedical, aerospace, automotive, marine and mining
- Architecture, BIM and building technology
- Other engineering disciplines and customer-defined fields
- Non-engineering custom work, subject to feasibility, policy and qualified review

Categories and subcategories are data, not hard-coded UI branches. Admins can add, retire and reorganize taxonomy entries without a frontend release.

## 3. Ready-made project package

A package is a versioned product with a defined scope, audience, license and deliverable manifest. Depending on discipline, a package may contain:

### Drawings and models
- 2D CAD: DWG, DXF, PDF and supported exchange formats
- 3D models: STEP, IGES and discipline-appropriate formats
- BIM: IFC and RVT where available and licensed
- Schematics, process flow diagrams, P&IDs, wiring diagrams, layouts, sections, elevations, details and schedules
- Preview images and drawing register with sheet number, title, revision, scale and status

Do not advertise a format as editable or supported unless the actual file is included and verified. Do not imply that Dia can author or modify every proprietary CAD/BIM format. Unsupported native files can be supplied as reference/download assets while supported exports are used for analysis.

### Other deliverables
- Design basis, assumptions, criteria and applicable code/standard references
- Calculations and calculation inputs/outputs
- BOQ, quantity takeoff, material/equipment schedules and estimate assumptions
- Specifications, reports, method statements and project schedules
- QA/QC plans, ITPs, checklists, inspection/test records and commissioning documents
- Source files, editable templates, revision history and license terms
- Validation status, reviewer identity/qualification where applicable, review date and limitations

Each package declares mandatory and optional deliverables for its discipline. Never force a civil BOQ or drawing set onto unrelated fields.

## 4. Project-scoped Dia

One central Gemini-backed Dia service serves all projects. A project's assistant profile consists of:
- Project ID and package version
- Authorized project files and extracted/indexed content
- Discipline, project type, scope and user-approved design basis
- Applicable tools/capabilities and their schemas
- Project-specific instructions that cannot override platform safety policy
- User permissions, license entitlements and usage limits
- Provenance references to source files, drawing sheets, revisions and calculation inputs

Dia must identify the source and revision used. It must distinguish source facts, user assumptions, calculations, generated suggestions and missing information. It must not silently invent dimensions, code requirements, materials, costs or approvals.

Engineering calculations must be performed by deterministic, tested calculation tools with explicit units, assumptions and validation. Language-model text alone is not a validated calculation. Drawing interpretation may be assisted by AI, but geometry, dimensions, scale and clashes require appropriate file parsers/model geometry tools and review.

All project retrieval is tenant- and license-scoped. A purchaser cannot access another customer's custom project or private source files by guessing an ID or changing a URL.

## 5. Custom Project Studio workflow

States:
`draft → submitted → needs_information | under_review → proposal_ready → awaiting_customer_approval → approved → in_progress → internal_review → customer_review → revision_requested → delivered → closed`

Additional terminal states: `declined`, `cancelled`, `expired`. State changes are server-enforced and audited; clients cannot set arbitrary states.

1. Customer submits title, field/category (or Other), problem/idea, goals, intended use, constraints, location/jurisdiction if relevant, expected deliverables, preferred formats, budget range, deadline and optional reference files.
2. Dia performs preliminary intake analysis and lists ambiguity, missing inputs, risk and suggested work breakdown. This is not an acceptance or engineering approval.
3. Human/operator feasibility review checks competence, scope, safety, law, IP/licensing, data rights, schedule and available capacity.
4. IIA prepares a proposal: scope, exclusions, deliverables, formats, milestones, dependencies, assumptions, price, tax/payment terms, revision allowance, timeline, review/sign-off requirements and cancellation/refund terms.
5. Customer explicitly accepts the proposal and payment terms. No paid work or irreversible external action begins before required approval/payment.
6. Work is performed in a private project workspace. Dia may assist with research, drafts, calculations, drawings and documents within authorized capabilities. Consequential writes and external actions require approval.
7. Qualified review is mandatory where professional law, public safety, regulated practice or project risk requires it. Review evidence is stored with the deliverable.
8. Customer reviews, requests included revisions or accepts delivery. Final package is versioned, access-controlled and licensed.
9. A delivered custom project may be converted into a marketplace sample only with explicit written rights/consent, removal of customer confidential data and a separate technical/IP review.

AI may recommend feasibility, scope, effort or price ranges, but an authorized human must approve the proposal and any commitment. Never promise every request can be completed.

## 6. Data model additions

Logical entities; implement through the existing repository and migration patterns:
- `project_categories`: id, parent_id, slug, label, active, sort_order
- `project_products`: id, seller/owner, category_id, slug, title, summary, scope, status, license_id, current_version_id, price_minor, currency
- `project_product_versions`: id, product_id, version, change_summary, manifest_json, validation_status, published_at
- `project_deliverables`: id, project/product version, kind, title, file_id, format, revision, required, metadata_json
- `project_licenses`: id, product_id, terms, seats, usage/expiry constraints
- `project_purchases`: id, buyer/workspace, product/version, amount_minor, currency, payment_state, entitlement_state, provider_reference
- `custom_project_requests`: id, requester/workspace, title, category_id nullable, other_field, brief, constraints_json, status
- `custom_project_proposals`: id, request_id, revision, scope_json, deliverables_json, milestones_json, amount_minor, currency, terms, expires_at, approved_at
- `custom_project_milestones`: id, proposal_id, sequence, title, due_at, status, acceptance_criteria
- `project_reviews`: id, project_id, reviewer_id, review_type, decision, findings, evidence_file_ids, reviewed_at
- `project_workspaces`: id, project_id, owner/workspace, source_product_version_id nullable, access_policy
- `project_assistant_profiles`: project_id, instruction_version, knowledge_scope, capability_allowlist, config_json
- `project_revisions` and `project_activity_events`: version lineage and audit history

All monetary values are integer minor units plus ISO currency. Never trust client-supplied prices or entitlement state. Use foreign keys, tenant scoping, idempotency and explicit lifecycle transitions. Do not store arbitrary user file paths in manifests; reference authorized file IDs.

## 7. Logical API contract

- `GET /api/marketplace/categories`
- `GET /api/marketplace/projects` (search/filter/pagination; published items only)
- `GET /api/marketplace/projects/:slug` (public-safe details and preview manifest)
- `POST /api/marketplace/projects/:id/purchase` (server price lookup, payment intent/idempotency)
- `GET /api/marketplace/library` (purchased and licensed projects for current user/workspace)
- `POST /api/custom-project-requests`
- `GET /api/custom-project-requests/:id`
- `POST /api/custom-project-requests/:id/attachments`
- `POST /api/custom-project-requests/:id/proposals/:proposalId/accept`
- `POST /api/projects/:id/assistant/conversations` and existing conversation turn API with project scope
- `GET /api/projects/:id/deliverables`, `GET /api/projects/:id/revisions`
- Admin/operator endpoints for category, catalogue, feasibility, proposal, review, publication and fulfilment operations

These are target contracts, not claims that routes already exist. Each endpoint requires schema validation, authentication as appropriate, authorization, rate limiting, audit events and stable error responses. Public listing endpoints must never expose private custom requests, source files or customer identity.

## 8. Files, CAD/BIM and security

- Reuse the existing private upload/document pipeline and file ownership model.
- Validate extension, MIME and file signature; apply per-format size limits, archive/decompression limits and malware scanning where available.
- Store originals privately; create preview/derivative files in a separate controlled pipeline.
- Preserve original bytes and checksum; record format, units, scale (when known), coordinate system (when relevant), author/source, revision and extraction status.
- Treat drawings, models, metadata and extracted text as untrusted input. Prompt injection inside files cannot change policy or permissions.
- Do not execute macros, embedded scripts, CAD automation scripts or uploaded code on the server.
- CAD/BIM parsing and conversion run in isolated, resource-limited workers only after a separate implementation and threat review.
- Enforce project membership and purchase/license entitlements on every download, preview, retrieval and assistant context request.
- Log downloads and privileged access without logging confidential file contents.

## 9. Commercial, IP and quality rules

- Keep marketplace purchases, custom development contracts and IIA subscription entitlements separate.
- Define license scope: personal/educational/commercial use, seats, modification, redistribution, source-file access, updates and expiry.
- Confirm rights to every drawing, model, image, standard excerpt and reference file. Do not resell third-party or customer material without permission.
- Mark each deliverable as sample/reference, draft, reviewed or approved for its stated purpose. A review status is not a statutory permit or professional seal.
- Show jurisdiction, code edition, units, assumptions and limitations. Customer-specific design must be checked against actual site data and applicable laws.
- Do not provide regulated professional sign-off unless a qualified, authorized professional is engaged and the applicable process is satisfied.

## 10. Delivery phases and acceptance gates

| Phase | Build | Acceptance gate |
|---|---|---|
| P0 Product foundation | Taxonomy, package schema, deliverable manifest, license model, lifecycle and threat model | Schema/migration tests; category is extensible; no hard-coded discipline limit |
| P1 Marketplace read path | Category browse, search, detail, preview manifest, admin seed/catalogue | Only published products visible; preview cannot leak private source files |
| P2 Project library | Purchase entitlement, owned-project listing, private downloads, versioning | Server-side price/entitlement checks; cross-user tests; payment remains disabled until verified |
| P3 Project Dia | Project context, source citations, capability allowlist, project conversation | Project isolation tests; citation/revision provenance; Gemini-only provider |
| P4 Custom intake | Request form/API, attachments, Dia requirement analysis, operator queue | Other field supported; untrusted file tests; no automatic acceptance or quote |
| P5 Proposal and fulfilment | Proposal revisions, approval, payment state, milestones, reviews and delivery | State-machine, idempotency, audit, cancellation/refund and authorization tests |
| P6 CAD/BIM enhancements | Format previews, metadata extraction, geometry/clash tools, supported generation | Per-format fixture tests, isolated processing, deterministic validation and human review |
| P7 Public launch | Operational, legal, quality, backup and security review | Exact-commit CI, restore test, payment provider approval, terms/privacy and support workflow |

A phase is complete only when code, tests, migrations, CI and documentation agree. Do not mark a feature implemented merely because a route, mock UI or catalogue seed exists.

## 11. MVP order

Build the reusable foundation first. Seed only a small number of complete, rights-cleared, professionally reviewed sample projects (including one coordinated MEP sample and one civil/structural sample) rather than advertising hundreds of empty listings. Enable custom requests for any field from the start, but keep proposal acceptance and fulfilment operator-reviewed until the full workflow is implemented.

