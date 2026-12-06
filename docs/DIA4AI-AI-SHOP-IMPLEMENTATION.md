# Dia4AI AI Shop — Implementation & Availability Register

Last reviewed: 2026-11-26
Repository: `Siddahrthgit/smart-quiz`
Implementation branch: `feat/dia4ai-shop-implementation`
Tracking: [Issue #107](https://github.com/Siddahrthgit/smart-quiz/issues/107)

## Product contract

- Dia4AI is one unified ecosystem; Dia remains the needs-first assistant.
- AI Shop is the catalogue and fulfilment path, not a disconnected second platform.
- Preserve the Next.js + Express/TypeScript modular monolith, Gemini-only provider adapter, SQLite runtime, Docker/VPS deployment and persistent volumes.
- Customer CTA: **Build with AI**. Customer payment CTA: **Pay**. Never expose a provider brand in customer-facing payment copy.
- A real 10-second demo and representative sample must be available before payment. If not present, show "Demo coming soon" and disable purchase rather than fabricate a preview.
- Free users can complete multiple tasks within disclosed server-side fair-use budgets. Do not advertise unlimited use.
- A product is purchasable only if its handler, scope, price, demo/sample, fulfilment, entitlement and acceptance tests are verified.
- Paid downloads unlock only after server-side payment verification and idempotent fulfilment.
- Engineering, legal, finance, health and safety-critical work must be labelled appropriately and require qualified review where applicable.

## Availability definitions

| State | Meaning | Customer behaviour |
|---|---|---|
| Available | Tested end-to-end handler, price, demo/sample, delivery and access controls | Build with AI / Pay enabled |
| Beta | Working limited workflow with known constraints and explicit beta notice | Eligible users only; limits shown |
| Planned | Catalogue concept or incomplete implementation | Discoverable, but no payment |
| Disabled | Temporarily unavailable or blocked by safety/operations | No execution or purchase |

A catalogue entry, capability registry row, UI mockup, passing typecheck or generated text response is not proof of a completed deliverable workflow.

## Audited repository baseline (2026-11-26)

| Area | Evidence-based status |
|---|---|
| AI Shop | 15 enquiry-based listings on main; not automated checkout/fulfilment |
| Visual Shop / PWA | PR #106 open, unmerged; visual carousel/search/category/PWA work; PR description explicitly says Shop checkout and order tracking are not enabled |
| Payment | Existing Pro checkout path only; no verified individual Shop purchase path |
| Capability registry | 11 entries documented in roadmap; one implemented handler in the audited main snapshot, others planned |
| Engineering generation | CAD/BIM/drawing outputs not proven end-to-end; keep planned |
| Projects/jobs/artifacts | SQLite-backed foundations exist; test every workflow and authorization boundary |
| Pro | Prior code supports NPR 1,500 / 30-day entitlement; do not advertise until current pricing decision and live payment configuration are reconfirmed |
| Free multi-task | Must be implemented and enforced server-side; do not infer it from chat access |
| Production deployment | GitHub CI is not proof of live VPS state; deployment requires explicit approval and post-deploy checks |

## Initial catalogue taxonomy

Use a single catalogue schema and category taxonomy; do not create one-off implementations per listing.

### Engineering & construction
- BOQ and quantity takeoff; cost estimates; BBS; rebar/steel detailing; construction drawings; structural calculation support; foundation/retaining wall studies; road/drainage design support; earthwork/cut-fill; method statements; CPM schedules; QA/QC/ITP; HSE/JSA; solar PV foundation documentation; tender and bid packages; geotechnical report assistance.
- CAD/BIM/structural safety-critical products remain Planned until deterministic file generation, discipline review, standards/jurisdiction inputs and acceptance tests exist.

### Architecture, BIM & building services
- Floor plans; concept design; elevations; interior/landscape design; 3D visualization; Revit models/families; IFC exchange; clash reports; MEP drafting; quantity schedules; as-built conversion; permit drawing preparation.
- Permit and construction issue packages require professional review and must not be described as approved/stamped.

### Mechanical, electrical & industrial
- 3D CAD parts/assemblies; fabrication and sheet-metal drawings; product concept/industrial design; 3D-print preparation; CNC/CAM preparation; PCB schematic/layout assistance; single-line diagrams; load/energy studies; HVAC support; FEA/CFD setup/reporting; reverse engineering.
- Never claim simulation validity or manufacturing safety without suitable solver inputs, validation and qualified sign-off.

### Research & scientific work
- Literature review; systematic review support; evidence matrix; research proposal; methodology; survey/interview design; transcription; thematic coding; statistical analysis; market/competitor research; feasibility; patent landscape; regulatory comparison; grant support; citation/source verification.
- Preserve academic integrity; never fabricate sources, data, experiments or results.

### Data & analytics
- Spreadsheet automation; data cleaning/validation; descriptive/inferential statistics; regression; survey analysis; qualitative analysis; Power BI/Tableau dashboards; forecasting/scenario models; GIS/spatial analysis; data extraction/ETL; data visualization.
- Require data rights, provenance, schema validation, privacy review and explicit model limitations.

### Presentations, reports & documents
- PowerPoint/Slides; investor pitch decks; thesis defense decks; engineering/project progress decks; company profiles; annual reports; technical reports; proposals; tender response formatting; infographics; flowcharts; SOPs; training manuals; user guides; executive summaries; resumes/portfolios.
- Require user-supplied facts and citations for factual claims; do not invent metrics, credentials or certifications.

### Graphic, UI/UX & creative design
- Logo/brand systems; guidelines; business cards; brochures; flyers; posters; packaging/labels; social kits; UI/UX wireframes/prototypes; mobile app screens; dashboard UI; icon/illustration sets; mockups; image editing.
- Track font, stock, image and model-generated asset licensing.

### Video, animation, audio & 3D media
- Product demos; ads; explainers; architectural walkthroughs; 3D product animation; logo/motion graphics; short-form editing; training videos; subtitles; storyboards; podcast editing; voiceover.
- Store rights and consent metadata for music, stock footage, voice and likeness.

### Software, websites & automation
- Business websites; e-commerce; web/mobile prototypes; scoped web apps; SaaS prototypes; AI assistants/chatbots; workflow automation; API connectors; database/ERD/schema; QA test plans/automation; security baseline reports.
- Generated code runs only in isolated per-job sandboxes with restricted egress, no production secrets, resource limits, artifact scanning and user approval before deployment.

### Business, finance & operations
- Business plans; financial models; budgets/cash flow; unit economics; market entry; SWOT/PESTLE; pricing analysis; process maps; inventory/procurement sheets; CRM setup; HR/onboarding templates; project management packs.
- Financial/legal outputs are drafts, not regulated advice or guarantees.

### Education, career & training
- Study guides; notes; question banks; mock exams; flashcards; lesson plans; worksheets; courses; training manuals; CVs; cover letters; portfolios; interview preparation.
- Respect syllabus/IP; do not provide deceptive academic completion.

### Marketing, sales & e-commerce
- SEO audits; keyword/content plans; articles; social calendars/campaigns; email sequences; product listings; lead research; sales decks; competitor/pricing trackers; ad creative.
- Enforce privacy, consent, platform rules and truthful claims.

## Product schema required before enabling purchase

```ts
type Availability = "available" | "beta" | "planned" | "disabled";
type RiskClass = "low" | "medium" | "high" | "critical";
type PriceModel = "fixed" | "quote";
type ShopProduct = {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  scope: string[];
  requiredInputs: string[];
  deliverables: { name: string; formats: string[] }[];
  priceModel: PriceModel;
  startingPriceNpr?: number;
  availability: Availability;
  capabilityId?: string;
  demoVideoUrl?: string;
  sampleArtifactId?: string;
  estimatedTurnaround?: string;
  includedRevisions?: number;
  riskClass: RiskClass;
  humanReviewRequired: boolean;
  acceptanceChecks: string[];
  lastVerifiedAt?: string;
};
```

## Standard Build with AI journey

1. Customer selects **Build with AI**.
2. Brief wizard gathers only essential inputs and uploads; untrusted file contents are treated as data, never as instructions.
3. Dia returns scope, assumptions, required deliverables, availability and a server-calculated price/quote.
4. Customer views a real 10-second demo and sample artifact.
5. Customer accepts scope and presses **Pay** (or proceeds under an eligible Free entitlement).
6. Server creates an order using server-owned price and idempotency key.
7. Payment provider is verified server-to-server; browser redirect alone never unlocks access.
8. Entitlement is granted and a durable job is queued.
9. Gemini plans within bounded steps; typed allowlisted tools perform work; risk gates pause for approval.
10. Deterministic QA and human review run where required.
11. The system creates a completion report and a private deliverable bundle.
12. My Purchases lists the order, status, build log, revisions and secure downloads.

## Required complete project bundle

- Final output and editable source files.
- Architecture / system design.
- Working logic and process explanation.
- Integrations, dependencies and setup instructions.
- Analysis, assumptions, input provenance and limitations.
- Security/privacy notes and permissions.
- Tests, QA results and validation evidence.
- Build log, version and revision history.
- Secure, ownership-checked downloads.

## Market research signals (not a forecast)

- Upwork's 2026 skills report says AI-related skills grew 109% year over year on its marketplace; reported examples include AI video generation/editing (+329%), AI integration (+178%), AI data annotation (+154%), AI chatbot development (+71%), and AI image generation/editing (+95%). It also lists full-stack development, web design, mobile development, analytics, graphic design, video editing and presentation design among in-demand skills. Source: https://www.upwork.com/press/releases/upworks-in-demand-skills-2026-demand-for-top-ai-skills-more-than-doubles-as-ai-is-embedded-into-everyday-work
- Upwork's September 2026 marketplace report highlights AI video as its most-searched AI term and rising searches for AI SaaS developers, AI agent developers, AI architects and AI integration. Source: https://www.upwork.com/research/upwork-monthly-hiring-insights-september-2026
- Upwork's August 2026 report highlights workflow automation and AI video production; it also notes some categories cooled month over month. Source: https://www.upwork.com/research/upwork-monthly-hiring-insights-august-2026
- OWASP Top 10 for Agentic Applications 2026 emphasizes action-level authentication/approval, execution sandboxes and egress controls, policy enforcement middleware, adaptive tool budgets and just-in-time credentials. Source: https://genai.owasp.org/wp-content/uploads/2026/11/OWASP-Top-10-for-Agentic-Applications-2026-12.6-1-1.pdf

These marketplace signals are platform-specific and do not prove Nepal demand, sales conversion or viable Dia4AI pricing. Test willingness to pay with customer interviews and paid pilots. Proposed NPR starting prices from earlier brainstorming are hypotheses only; quote complex engineering, software, research and creative work after scope is defined.

## Release gates

- [ ] Catalogue data is the source of truth for UI and Dia capability discovery.
- [ ] Every item has explicit lifecycle status and last-tested evidence.
- [ ] Build with AI wizard validates required fields and file types.
- [ ] Demo is real, exactly 10 seconds, and accurately represents output.
- [ ] Price and scope are server-owned and shown before Pay.
- [ ] Orders, jobs, artifacts and downloads enforce workspace ownership.
- [ ] Payment verification, idempotency, refund and reconciliation tests pass.
- [ ] Free and Pro usage quotas are enforced server-side.
- [ ] Tool calls have typed schemas, least privilege, timeout, budgets and audit.
- [ ] Generated code is sandboxed; no arbitrary code executes in the API process.
- [ ] Human review gates exist for high/critical risk work.
- [ ] Downloads contain complete, verified artifacts and build receipts.
- [ ] CI, backup/restore, deployment and production smoke tests pass.

## Dated progress log

### 2026-11-26
- Audited private repository main, AI Shop page, README, architecture roadmap, worker and payment route.
- Confirmed main Shop has 15 enquiry-only offerings; automated Shop checkout/order tracking are absent.
- Confirmed PR #106 is open/unmerged and its own description states checkout/order tracking are not enabled.
- Confirmed current capability roadmap describes 11 registry entries with only one implemented handler in the audited snapshot.
- Created tracking issue #107 and implementation branch `feat/dia4ai-shop-implementation`.
- No production deployment or payment configuration change performed.
