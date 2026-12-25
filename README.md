# Dia4AI — One AI. Every Possibility.

Dia4AI is the company and parent platform. **Dia** is its single shared assistant. **Smart Quiz AI** is the first focused customer product: it turns a student's study PDF into a practice exam and explains mistakes.

The official naming, product boundaries, legacy-name mapping, and 90-day scope freeze are defined in [Product Identity and 90-Day Scope](docs/PRODUCT-IDENTITY-AND-SCOPE.md). Use that document as the source of truth for public product naming. Do not create separate public products for Smart Exam Preparation, smartexam, or exam-related Study Planner features.

Legacy names and applications may still exist in code, URLs, databases, and deployments. This decision consolidates the product identity; it does **not** authorize deleting code, data, user accounts, or routes before dependencies and migration safety are checked.

The existing Next.js frontend and Express/TypeScript API remain a single self-hostable modular monolith in one Docker deployment.

**Important:** the current branch is an active MVP foundation, not a complete production AI agent. Gemini-backed chat and public Dia planning routes, PDF text extraction/page retrieval, and a narrow allowlisted capability executor exist. Project metadata, jobs, artifacts and payment operations have SQLite foundations; legacy user, quiz, document and spreadsheet compatibility writes still use snapshot-style persistence and need concurrency hardening. Semantic document retrieval, broad executable tools, complete tenant isolation, payment lifecycle automation, and end-to-end production assurance remain incomplete.

## Start developing

Requirements: supported Node.js LTS and npm.

```bash
npm install
npm run dev
```

Check each workspace's scripts if your local environment needs separate web/API startup.

## Single-container deployment

See [README-DEPLOYMENT.md](README-DEPLOYMENT.md) for the current Docker setup and environment configuration.

## Architecture and roadmap

Read [Product Identity and 90-Day Scope](docs/PRODUCT-IDENTITY-AND-SCOPE.md) first for the canonical product names and immediate scope. [Dia4AI Main Vision](docs/DIA4AI-MAIN-VISION.md) remains the longer-term architecture direction, not a list of products to launch now. Read [IIA-ROADMAP.md](IIA-ROADMAP.md) for engineering details, security boundaries, and production acceptance criteria.

## Principles

- Keep the web app and API in one repository.
- Use Google Gemini as the sole AI model provider; specialist agents may route to different Gemini models. Keep API keys server-side.
- Treat public repositories as references/dependencies, not code to copy blindly.
- Do not claim a feature works until it is implemented and tested.
- Keep uploaded documents private by default and persist application data durably before production use.
- Local Docker can be free; model inference, hosted services, and always-on hosting may have quotas or costs.

## Business services and payment status

The `/business` page describes optional human-delivered workflow audit, pilot-planning and advisory services. The displayed amounts are starting-price proposals only; scope and availability must be confirmed in writing. The integration briefing is local to the browser and must be sent by the user.

**Online checkout is disabled.** The server returns HTTP 503 for `/api/business/checkout`; it does not create Stripe Checkout Sessions. Do not configure a Stripe key expecting payment to work, and do not accept off-platform payment based only on a website enquiry.

The planned Dia4AI pricing direction is Dia Pro at NPR 500 for 30 days and individual downloadable products generally around USD 1–2. These are not active offers while app-specific checkout and fulfilment remain disabled. The legacy Khalti initiation route returns HTTP 410; only previously created pending Khalti transactions remain eligible for server-side verification through the return/status routes. No new payment should be initiated from this branch.

Before any future checkout is enabled, implement and test signed provider events, idempotent fulfilment, entitlement expiry/reversal, refunds/reconciliation, and the exact customer-facing scope and terms. Never grant access from a browser redirect alone.

## IIA Business cost and profitability plan

The internal planning model is documented in [IIA-BUSINESS-COST-AND-PROFITABILITY.md](docs/IIA-BUSINESS-COST-AND-PROFITABILITY.md). It separates IIA Unlimited subscription economics from IIA Business implementation revenue, includes cost and payment-fee sensitivity scenarios, and lists items that must be verified against real usage and invoices. This is an internal planning estimate, not audited financial data; do not publish internal margin assumptions on customer-facing pages.
