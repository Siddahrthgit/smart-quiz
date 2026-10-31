# IIA Student + Business Dual-Workspace Implementation

## Purpose

Build IIA as one platform with two customer workspaces: Learn Space for students and Business for teams. Preserve the existing Next.js + Express monorepo, Gemini-only provider policy, current authentication, upload, quiz, result, and business review flows. Do not create a second application or duplicate AI backends.

## Verified repository baseline (2026-10-31)

- The current main branch is `Siddahrthgit/smart-quiz`.
- Pull request #63 was merged. It changes the dashboard's Business links to local routes and adds route aliases: `/learn` redirects to `/dashboard`; `/workplace` redirects to `/workspace`. These aliases do not constitute separate finished workspaces.
- The Learn dashboard already reads quiz and result history from the API.
- Business has a landing page, a Review & Rewrite page, and a server-side checkout endpoint with fixed server-defined offers.
- The capability registry currently registers one capability (general AI conversation). The catalogue must not imply that 1,000 workflows are live.
- The repository roadmap documents important remaining release blockers, including durable storage and automated production acceptance.

## Product architecture

One account and one API, with two workspace experiences:

- `/learn`: student workspace and study navigation.
- `/business`: business workspace and business navigation.
- `/workspace`: shared Dia chat.
- `/services`: searchable catalogue with explicit lifecycle states.
- Shared services: authentication, Gemini provider adapter, uploads, usage metering, audit events, and privacy controls.

The two workspaces must share infrastructure, not user-facing task context. A student must not see another student's files or results. Business documents and business workspaces must remain tenant-scoped.

## First release: 10 workflows

### Student workflows

1. PDF Study Assistant — upload a PDF, ask questions grounded in extracted PDF text, cite pages where available, and admit when text extraction is unavailable.
2. Quiz Generator — generate questions from a selected uploaded document or topic, persist the quiz, and allow attempts.
3. Flashcard Builder — create and save question/answer cards from selected source material.
4. Study Planner — create a dated plan from subjects, exam date, available hours, and priorities; allow editing and completion tracking.
5. Mock Examination — create a timed quiz from a selected subject/source, score objective questions, and show explanations and weak topics.

### Business workflows

6. Document Review — review supplied text or supported PDFs for clarity, contradictions, missing information, risks, and prioritized recommendations.
7. Document Rewrite — improve supplied text while preserving facts, figures, and commitments; flag ambiguity rather than inventing content.
8. Proposal & Report Drafting — generate a structured first draft from user-supplied facts and a defined audience/purpose.
9. Meeting-to-Actions — turn supplied meeting notes/transcript into decisions, owners, deadlines, and unresolved questions.
10. Spreadsheet Analysis — inspect an uploaded supported spreadsheet, summarize columns and data quality, calculate transparent descriptive metrics, and explain limitations.

## Honest lifecycle states

- `planned`: visible as planned; cannot be launched as a working tool.
- `implemented`: route and handler exist; automated acceptance test is present.
- `verified`: acceptance tests pass and deployed end-to-end smoke test has passed.

Never mark a workflow verified from a UI link, prompt template, or successful build alone. A catalogue card must show its state and must not charge for a planned workflow.

## Implementation sequence and acceptance gates

### Gate 0 — Stabilize the current baseline

- Run root install from the committed lockfile.
- Run server tests, TypeScript checks, web production build, and Docker build.
- Inspect CI and deployment workflow results for the exact commit.
- Keep existing working UI and infrastructure; do not replace layouts without an approved design change.

### Gate 1 — Workspace navigation and authorization

- Replace redirect-only aliases with real Learn and Workplace landing pages.
- Add explicit Student / Business workspace selection after sign-in, preserving a user's last workspace.
- Enforce server-side ownership checks for quizzes, attempts, documents, and business records.
- Add tests proving cross-user and cross-tenant reads/writes are rejected.

### Gate 2 — Student workflows

- Reuse existing PDF upload, quiz generation, quiz attempts, and results APIs.
- Add flashcard persistence and review state.
- Add study-plan persistence and progress updates.
- Add timed mock-exam behavior and objective scoring.
- Add source-grounding tests, malformed/empty PDF tests, and quota/error-state tests.

### Gate 3 — Business workflows

- Reuse the existing Review & Rewrite flow and Gemini chat path.
- Add structured proposal/report output, meeting action extraction, and spreadsheet parsing as separate validated workflows.
- Preserve source text and show changes; do not silently alter numbers or legal/engineering commitments.
- Require human approval before external side effects. No automatic sending, publishing, purchasing, or modifying third-party systems.

### Gate 4 — Catalogue, metering, and payments

- Register each workflow with stable ID, audience, category, inputs, outputs, endpoint, lifecycle state, auth requirements, and human-review requirement.
- Meter usage server-side; clients cannot set price or usage totals.
- Keep proposed prices visibly proposed until payment, entitlements, refunds/cancellations, and support are implemented and tested.
- Do not advertise unlimited use; publish fair-use limits and provider availability caveats.

### Gate 5 — Release verification

For each workflow test: valid input, invalid input, missing auth, wrong owner/tenant, provider quota, timeout, malformed output, retry, usage metering, and mobile viewport.

A workflow becomes `verified` only after CI acceptance tests and a deployed end-to-end test pass. Record the tested commit and date.

## Non-goals for the first release

- Do not generate 1,000 duplicate prompt variants.
- Do not introduce another model provider or paid orchestration service.
- Do not expose private uploaded files through public static URLs.
- Do not claim OCR, video understanding, CAD/drawing compliance, or live web research unless the relevant implementation and tests exist.
- Do not enable live payments or paid access entitlements until the complete payment lifecycle is implemented and verified.

## Immediate engineering priority

Start with Gate 0, then Gate 1. The recent route-alias merge is useful navigation groundwork, but it does not prove that Learn Space and Workplace are complete. Build the two workspace shells around the existing authenticated APIs before adding new tools.
