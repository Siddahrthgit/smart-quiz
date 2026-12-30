# Dia4AI market-demand and implementation research

**Research date:** 2026-12-14  
**Repository baseline:** `main` at `cb5dc5929d57ca8fe5ad471a8cf3a538aa402e15`  
**Purpose:** Translate current marketplace signals into a cautious product roadmap. This is research and prioritization, not proof of customer demand in Nepal or proof that Dia4AI can currently fulfil these products.

## 1. Evidence quality and demand signals

### Source-backed observations

- Upwork's 2026 In-Demand Skills report (published 2026-02-04; completed marketplace jobs from 2025) reports AI-related skills up 109% year over year. It reports AI video generation/editing +329%, AI integration +178%, AI data annotation/labeling +154%, and AI image generation/editing +95%. Its high-volume categories also include full-stack development, data analytics, graphic design, video editing, presentation design, social media marketing, SEO, lead generation, general research and manual testing. The methodology is Upwork marketplace activity, primarily US-origin demand; it is not global Google query volume.
  Source: https://www.upwork.com/press/releases/upworks-in-demand-skills-2026-demand-for-top-ai-skills-more-than-doubles-as-ai-is-embedded-into-everyday-work
  Research page: https://www.upwork.com/research/in-demand-skills-2026

- GetFreelancer's December 2026 snapshot (aggregated listings from multiple job boards; crawled 2026-12-14) reports 40,972 listings. Frequent tags include sales (2,101), graphic design (1,984), content writing (1,210), video editing (1,134), social media marketing (1,063), data entry (1,052), website design (990), marketing (970), video production (908), web development (894), content creation (878), digital marketing (848) and software engineering (854). This is a third-party aggregation, not a representative census; duplicate/coverage bias is possible.
  Source: https://www.getfreelancer.com/reports/2026-12

- Himalayas' Nepal remote-job snapshot, current 2026-12-14, lists 1,027 remote jobs open to people in Nepal. Its leading categories include AI training (275), software engineer (153), AI training specialist (101), data annotator (100), backend engineer (64), language/linguistics (59), data annotation (52), AI evaluation (51), developer (50) and freelance AI trainer (48). These are job listings, not product searches or purchases; categories may overlap.
  Source: https://himalayas.app/remote-work-statistics/jobs/categories/countries/nepal

- Autodesk's 2026 AI Jobs report describes a 147% increase in AI-related job listings in Design & Make industries over two years. This supports interest in AI across architecture, engineering, construction, design and media, but does not prove demand for autonomous CAD/BIM deliverables.
  Source: https://adsknews.autodesk.com/en/news/2026-ai-jobs-report/

### Interpretation

Demand evidence is strongest for AI-assisted work embedded in existing disciplines, not standalone generic AI tools. People still pay for editing, judgment, checking, domain expertise, delivery and integration. Search interest, job postings, completed freelance jobs and actual purchases are different measurements; do not combine their counts into one market-size claim.

## 2. Opportunity map by Dia4AI domain

| Domain | Source-backed signal | Product opportunities (inference) | Suitable tool ecosystem to evaluate | Initial availability posture |
|---|---|---|---|---|
| Engineering / civil | Upwork demand for data analysis, testing, research and technical work; Autodesk Design & Make AI job growth | BOQ review, quantity take-off assistance, QA/QC forms, method statement drafts, progress reports, document checks | Existing TypeScript services; PDF extraction; spreadsheet libraries; Python calculation/validation tools only when sandboxed | Beta for existing draft handlers; engineering calculations/CAD planned |
| Architecture / BIM | Autodesk reports AI-job growth across Design & Make | Brief-to-space schedule, drawing issue register, model QA checklist, IFC metadata inspection, concept boards | IFCOpenShell, Blender, FreeCAD, OpenSCAD; evaluate file support and licensing | Planned until native-file round-trip and validation tests exist |
| Research | Upwork lists general research and market research among demanded services | Source-backed research briefs, evidence matrices, literature summaries, citation checks | Gemini Search grounding; Crossref/OpenAlex APIs where terms permit; PDF text/page retrieval | Beta for supplied-source analysis; full research package planned |
| Data / analytics | Upwork lists data analytics, extraction, visualization, processing and annotation | CSV cleanup, spreadsheet audit, dashboard brief, chart pack, data dictionary | Python/pandas in isolated worker, SQLite, DuckDB, Apache ECharts | Planned as Shop products until upload, validation, export and tests are complete |
| Presentations | Upwork lists presentation design among top design skills | Pitch deck, technical presentation, training slides, investor update | PptxGenJS or python-pptx, chart rendering, template assets | Planned; no purchasable listing until PPTX QA and sample delivery |
| Design / graphics | Upwork reports graphic design and AI image editing demand; GetFreelancer tags graphic design and Photoshop | Brand kit, social graphics, thumbnails, diagrams, product sheets | SVG/CSS, Inkscape, GIMP, ImageMagick; licensed image generation where permitted | Beta only for text/concept drafts; rendered asset package planned |
| Video | Upwork reports AI video generation/editing +329%; December aggregator lists video editing/production frequently | Short-form edit package, subtitles, ad storyboard, UGC ad script, repurposing kit | FFmpeg, Whisper-compatible transcription only if provider policy permits; timeline/render tools; media asset checks | Planned; no demo or sale until real sample and render pipeline exist |
| Software | Upwork lists full-stack, web design, mobile development, scripting/automation and manual testing | Landing page, small internal tool, bug reproduction, test plan, code review, API integration | Existing Next.js/Express/TypeScript, Playwright, Vitest/Node test runner, isolated build/test container | Beta for code drafts; executable generated software remains planned |
| Business | Aggregator shows sales and business-development listings; Upwork includes ecommerce management and virtual assistance | Website package, CRM setup, lead sheet, quotation template, SOP, workflow audit | Existing monolith, SQLite, spreadsheet export, approved third-party APIs | Enquiry/quote only until owner/customer separation and fulfilment are verified |
| Education | Himalayas Nepal remote jobs show online tutoring/education roles; Upwork shows training and research services | Study guide, question bank, revision plan, lesson slides, PDF explanation | Existing PDF pipeline, document export, quiz/question validation | Planned unless a specific handler, validated answer key and export test pass |
| Marketing | Upwork lists social media strategy, SEO, lead generation and campaign management; aggregator lists social marketing/content writing | SEO brief, content calendar, ad variants, lead research, analytics report | Existing Social Autopilot foundation; Gemini; analytics exports; human approval | Beta for draft-only social workflow; publishing/spend disabled |

Tool names above are candidates to evaluate, not claims that these packages are already integrated. Keep the monolith and Gemini-only model policy. External tools may be deterministic libraries or APIs; do not add another paid model provider.

## 3. Recommended first products

Prioritize by bounded scope, reliable output, low safety risk and ability to create a verifiable downloadable artifact:

1. **Business website package** — align with the latest public product-first direction in PR #149; keep scope, sample, price and delivery terms explicit.
2. **Business document pack** — quotation/invoice/SOP or company profile using templates and real editable exports.
3. **Marketing content pack** — content calendar, captions and ad variants; no auto-publishing or ad spend.
4. **Presentation pack** — editable PPTX with source notes, assets and rendering QA.
5. **Data cleanup/report pack** — CSV/XLSX input validation, transformations, summary and reproducible output.
6. **Civil QA/QC document pack** — checklists and report drafts with project-specification limits and qualified review.

This ordering is a product judgment based on bounded fulfilment, not a measured sales ranking. Keep CAD/BIM, structural calculations, medical/legal advice, autonomous deployment and unrestricted code execution out of the first paid release.

## 4. Current repository alignment and blockers

- Main remains a Next.js frontend plus Express/TypeScript server in a modular monolith, with Gemini as the sole model provider and SQLite/Docker/VPS infrastructure.
- Main README says online checkout is disabled. Business checkout returns 503; legacy new-payment initiation returns 410. No payment configuration should be changed in this work.
- Commerce backend PR #142 is open/draft; commerce UI PR #146 depends on #142; SEO PR #147 depends on #146. Keep this order and review migration/payment logic before any integration.
- PR #148 contains the master implementation matrix and documents 20 registry entries (10 implemented, 10 planned, 0 verified).
- PR #149 changes the latest public-site direction to one focused Business Website offer, with private owner workspace and separate customer experience. Its description explicitly says owner-only authorization is not yet implemented. This is a material product-direction constraint: do not publish a broad multi-product public storefront or expose private AI tools until the latest owner/customer separation decision is implemented and tested.
- Main CI run 49061990114 failed on 2026-12-14; GitHub job log download returned BlobNotFound. The failure cause remains unknown. A Gemini engineering review run 49061990056 also failed.
- No VPS commit/image or live deployment evidence was retrieved in this audit.

## 5. Release and availability rules

Use exactly these customer-facing states:

- **Available:** tested handler, actual fulfilment, active price/quote rules, genuine sample/demo where promised, acceptance tests, access controls and support/limitations are all evidenced.
- **Beta:** usable but constrained; show limits and do not imply full service or guaranteed output.
- **Planned:** no complete customer-ready handler/fulfilment evidence; do not accept payment.
- **Disabled:** intentionally blocked or unavailable; do not offer purchase.

A registry entry marked Implemented is not automatically Available. Never unlock paid downloads based on a browser redirect. Server must verify provider transaction/webhook, amount, currency, order and idempotency before granting a user-scoped download entitlement. Customer-facing payment button text is **Pay** only. Real 10-second demos may appear only if a real approved video asset exists. Free access may support multiple tasks with server-side fair-use quotas and transparent limits; never claim unlimited usage. Do not reintroduce Pro pricing unless current owner decisions explicitly confirm it.

## 6. Implementation sequence

1. Restore a clean, green CI baseline and obtain actual job failure logs.
2. Resolve the public/private product-direction implications of PR #149: public featured offer, private owner workspace, customer-only order/file access.
3. Reconcile commerce PR #142 → #146 → #147 against current main; retain checkout disabled.
4. Implement/verify server-side owner/customer authorization before private CRM, internal AI tools or customer files are exposed.
5. Select one low-risk deliverable and prove input → scoped plan → deterministic validation → artifact → customer download.
6. Add server-side Free fair-use accounting and per-task cost limits.
7. Expand product catalogue only when each capability has evidence and a genuine sample.

## 7. Non-goals for this research change

No production deployment, database migration, payment activation, payment-provider configuration, new AI provider, microservice, new recurring infrastructure or generated demo asset is included.
