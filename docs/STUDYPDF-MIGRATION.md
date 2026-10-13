# StudyPDF → IIA consolidation audit

Status: inventory only. No StudyPDF source has been copied into IIA by this document.

## Canonical repository

- Canonical repo: `Siddahrthgit/smart-quiz`
- Integration branch: `integration/studypdf-consolidation`
- Product name: Integrated Intelligence Agent (IIA)
- Target runtime: existing Next.js web app + Express/TypeScript API in one Docker deployment
- AI provider: Google Gemini only
- Do not rename the repository, change DNS, or retire StudyPDF hosting until the consolidated build and live smoke tests pass.

## Source repositories are different applications

### IIA (`smart-quiz`)
- npm workspaces: `apps/*` and `packages/*`
- Next.js frontend in `apps/web`
- Express/TypeScript backend in `apps/server`
- Existing deployment work includes Docker, same-origin API proxy, account/auth flows, PDF upload and text extraction, page-based keyword retrieval, PDF-grounded Q&A, optional Gemini Google Search grounding, bounded task mode, and quiz/attempt/upload metadata.
- Existing docs identify limitations including JSON-file metadata storage, keyword retrieval instead of semantic search, and MVP-level security. Re-test the current branch before relying on any feature.

### StudyPDF (`smart-quiz.institute`)
- Vite/React frontend and root `server.ts` Express backend
- Separate dependency graph and build pipeline; do not copy its root `package.json`, server entry point, or Vite configuration over IIA's Next.js workspace.
- Candidate capabilities advertised or visible in its source include AI-generated quizzes, notes/flashcards, wrong-answer review, study planning/progress views, and a feature Q&A endpoint. Each candidate must be traced to its actual routes/components and tested before migration is marked complete.
- Its feature Q&A fallback implementation is not the same as IIA's main chat controller. Reuse only the behavior that is useful, not a second chat stack.

## Consolidation rules

1. IIA's current Next.js + Express architecture stays authoritative.
2. Keep one server-side Gemini adapter and one shared error/fallback policy; no client-side API keys and no OpenAI provider.
3. Reuse or adapt StudyPDF feature logic into IIA modules/routes/components. Do not bring over a second app shell or duplicate auth/session system.
4. Preserve per-user document ownership, request validation, upload limits, and secret handling.
5. Check each source file's license and dependency compatibility before copying code.
6. Keep the integration on this branch until CI and feature tests pass; do not commit secrets or user data.

## Feature migration checklist

- [ ] Inventory StudyPDF routes, page components, data models, and feature dependencies.
- [ ] Map each candidate feature to existing IIA code; classify as already present, missing, or not worth migrating.
- [ ] Reconcile quiz/question/attempt data shapes and authorization.
- [ ] Port missing study-note and flashcard flows, if they are complete and reusable.
- [ ] Port wrong-answer review and weak-topic/progress flows without duplicating quiz state.
- [ ] Port study planner/progress features only after confirming their actual implementation and data model.
- [ ] Consolidate Gemini model selection, retry rules, timeout handling, and user-facing errors.
- [ ] Add mocked-provider tests and API/UI tests for each migrated feature.
- [ ] Build backend and frontend, build Docker image, and run container/API smoke tests.
- [ ] Verify persistent upload and metadata behavior across container restart.
- [ ] Verify deployment repo/branch/domain and server environment variable names without exposing secret values.
- [ ] Merge only after checks pass; then update deployment and DNS in a separate controlled step.

## Release acceptance criteria

- One Git repository and one deployable application.
- One Next.js UI and one Express API; no Vite app entry point in the runtime.
- Gemini chat works with the configured model and gives clear errors for quota, auth, timeout, and provider failures.
- PDF Q&A uses the uploaded document when requested and does not pretend a scanned/unreadable file was successfully extracted.
- Study tools preserve user isolation and existing data semantics.
- CI passes; Docker health endpoint and key API paths pass smoke tests.
- Existing data is backed up before any storage migration or deployment switch.
