# Dia4AI two-division catalogue and proposed pricing

Status: catalogue implementation draft; all prices are proposed NPR starting prices, not a live offer or confirmed market valuation. The public Shop UI must distinguish planned books from enquiry-only services.

## Division 1 — Learn Skills: AI-written books

Only books, textbooks, handbooks, guides and workbooks belong here. Books are authored with AI assistance, researched, checked, versioned and reviewed before publication.

| Product type | Proposed price (NPR) |
|---|---:|
| Short guide / quick reference | 99–199 |
| Beginner learning book | 199–399 |
| Practical handbook | 399–799 |
| Professional textbook | 799–1,499 |
| Advanced specialist reference | 1,499–2,999 |
| Book + workbook bundle | 499–1,999 |
| Custom learning book | 500–3,000+ |

Initial catalogue subjects include civil, structural, mechanical and electrical engineering; BIM/Revit, Civil 3D and GIS; programming, AI, cybersecurity and software; business, accounting, finance and marketing; agriculture, renewable energy and environment; mathematics and sciences; design, photography and video; languages, humanities and research methods.

Initial title price proposals are defined in `apps/web/app/shop/page.tsx`. The pilot is Complete Civil Engineering Fundamentals (NPR 499 proposed). Titles remain Planned until a reviewed edition, preview, format, source list, rights check and delivery path exist.

## Division 2 — Do Business: everything except books

No books or book-writing services belong in this division. It covers scoped non-book products, services and deliverables.

| Category | Examples | Proposed starting price (NPR) |
|---|---|---:|
| Engineering & construction | Quantity takeoff, BOQ, estimates, CAD, Revit/BIM, Civil 3D, GIS, QA/QC, HSE documents | 100–500+ |
| Software & automation | Websites, app prototypes, applications, chatbots, agents, workflow automation, APIs | 500–10,000+ |
| Business & finance | Business plans, market research, financial models, budgets, dashboards, spreadsheets | 300–500+ |
| Design & media | Logos, posters, brand identity, presentations, video editing | 100–1,000+ |
| Research & data | Research summaries, literature review support, data cleaning, analysis, market analysis | 150–500+ |
| Documents & communication | Letters, emails, CVs, proposals, reports, tender document support | 50–200+ |
| Education & professional | Tutoring, practice questions, skills assessments and project guidance (not books) | 100+ |
| Agriculture & industry | Farm, solar, environmental and operational planning reports | 300+ |

Large, ambiguous or high-effort work requires a custom quote. Confirm scope, assumptions, inputs, output formats, delivery time, revisions, exclusions and total price before payment.

## Shared subscription

Dia4AI Pro remains the single proposed subscription at NPR 1,500 per 30 days. It does not automatically include one-off custom deliverables. Only released, verified Pro-enabled capabilities are included, subject to published fair-use limits.

## Required product lifecycle

- `planned`: visible for discovery or interest only; not purchasable.
- `beta`: limited access with explicit limitations and eligibility.
- `available`: verified handler, price, entitlement, fulfilment, support and tests exist.
- `disabled`: hidden or unavailable; never advertise as working.

The current UI uses `Planned` for book titles and `Enquiry` for business services. Enquiry is not checkout, payment collection or fulfilment.

## Order and quality safeguards

1. Customer selects a division and describes the outcome.
2. Dia clarifies essential scope and routes only to verified capabilities.
3. Customer sees price/quote, assumptions, exclusions, delivery estimate and revision terms.
4. Payment is requested only through an approved, verified checkout.
5. Work runs with access controls, cost limits and audit records.
6. Deliverables are checked and securely handed over; failure and limitations are reported honestly.

Engineering, legal, financial, medical and safety-related outputs are drafts/advisory unless reviewed and approved by appropriately qualified professionals. Never claim certification, regulatory approval or guaranteed outcomes. Academic support must not facilitate plagiarism or misrepresent authorship.

## Release gates

- [ ] Separate Learn Skills and Do Business journeys and taxonomies.
- [ ] No books or book-writing offers appear in Do Business.
- [ ] Prices are configurable and shown before customer commitment.
- [ ] Availability status is backed by implementation and tests.
- [ ] Checkout, payment verification, entitlements, refunds and order tracking are tested before paid purchase is enabled.
- [ ] Each book has verified references, originality/copyright checks, editorial and technical review, edition/version, preview and delivery formats.
- [ ] Each service has a real handler/fulfilment path, scope definition, QA and support process.
- [ ] Accessibility, responsive layouts, privacy, security and CI checks pass.

## Important implementation truth

This change builds the two-division discovery UI and indicative catalogue only. It does not create book files, activate service fulfilment, enable one-off checkout, change subscription billing, or deploy to production.
