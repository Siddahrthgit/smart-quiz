# Product Identity and 90-Day Scope Freeze

**Status:** approved product direction  
**Effective period:** 90 days from adoption  
**Purpose:** remove competing names and overlapping public product promises without a rebrand, new domain, or infrastructure rebuild.

## Canonical identity

| Layer | Official name | One responsibility |
|---|---|---|
| Company and platform | **Dia4AI** | Owns and presents the product ecosystem. |
| Assistant | **Dia** | One assistant experience shared across Dia4AI. It is a feature, not a separately marketed competing product. |
| First focused product | **Smart Quiz AI** | Turns a student's study material into PDF-grounded practice exams and learning feedback. |

## Smart Quiz AI: single product promise

**Upload your study PDF, generate a practice exam from its content, and understand your mistakes with explanations.**

Its scope is limited to:
- Uploading and extracting text from study PDFs.
- Generating questions grounded in the uploaded material.
- Creating and taking practice exams.
- Explaining answers and mistakes.
- Showing results and weak topics.
- Retrying questions and providing simple study-planning support tied to exam preparation.

Study planning is a supporting feature of Smart Quiz AI, not a separate product.

## Name consolidation

| Existing name or surface | Decision |
|---|---|
| Smart Quiz AI | Keep as the only public exam-preparation product name. |
| Smart Exam Preparation | Retire as a separate product name; map to Smart Quiz AI. |
| smartexam | Treat as a legacy alias/slug; map to Smart Quiz AI where safe. |
| Study Planner | Merge only the exam-related planning feature into Smart Quiz AI; do not market it separately. |
| StudyPDF | Do not market as a competing exam-preparation product. Audit whether it contains independent PDF-reader functionality before retiring routes or code. |
| IIA Assistant | Use Dia as the single assistant name. |
| Dia | Keep as the single assistant identity across the platform. |
| IntegratedIA | Legacy/internal name only; no separate public product promotion. |
| IIA Business | Pause separate product branding and new feature work during this freeze. Reassess later only if it has a distinct paying customer problem and independently verified delivery. |

This is a public identity and scope decision, not authorization to delete databases, repositories, user accounts, files, or working routes. Legacy URLs should redirect only after their destination, authentication, data ownership, and compatibility have been tested. Do not remove StudyPDF code merely because its name is retired.

## What Smart Quiz AI will not promise during this freeze

- A general-purpose AI assistant or an all-in-one education platform.
- Guaranteed exactly-30-question output until that behavior is implemented and tested.
- Perfect answers, complete coverage of every PDF, or error-free OCR/extraction.
- Separate study-planner, PDF-reader, or exam-preparation products.
- Features that are only planned, mocked, or not acceptance-tested.

## 90-day operating rules

1. Use **Dia4AI** for the company/platform, **Dia** for the assistant, and **Smart Quiz AI** for the exam-preparation product.
2. Use one canonical product URL in marketing and customer messages. Keep legacy URLs only as tested redirects or compatibility routes.
3. Do not buy a new domain or start another naming exercise.
4. Do not create another product for a feature that belongs inside Smart Quiz AI.
5. Do not add unrelated platform capabilities to Smart Quiz AI during this period.
6. Prioritize credential security, reliable PDF upload/extraction, question generation, answer explanations, user-data isolation, and a real student test.
7. Measure the product using real outcomes: successful PDF uploads, completed practice exams, question quality, repeat use, failures, and paying-customer evidence.
8. Reconsider the scope only after the 90-day test, using user evidence rather than naming preference.

## Technical implementation guardrails

- Keep existing repositories, routes, databases, and deployment intact until an inventory identifies dependencies and migration risks.
- Search all public navigation, product listings, metadata, email templates, app manifests, and old links for legacy names before changing them.
- Maintain a mapping from each legacy name/URL to its canonical destination.
- Do not merge or delete codebases solely on the basis of similar names. Confirm overlapping user jobs, data models, authentication, storage, and live dependencies first.
- Back up data and test redirects/migrations before retiring any route or service.
- A product may be advertised as available only when its complete user journey has passed acceptance testing.

**Decision:** for the next 90 days, build and test one focused exam-preparation product: **Smart Quiz AI**, under **Dia4AI**, with **Dia** as the shared assistant.
