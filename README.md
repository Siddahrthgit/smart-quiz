# Dia4AI — One AI. Every Possibility.

Dia4AI is the product brand for the existing IIA application: one affordable AI ecosystem with two primary customer pathways — Explore Our Collection for ready-made products and Have an Idea? Build It for custom work. Dia is the integrated assistant available throughout both pathways. The custom-build journey, Have an Idea? Build It, is coordinated by Dia using eligible specialist capabilities and collection products. The existing Next.js frontend and Express/TypeScript API remain a single self-hostable modular monolith in one Docker deployment.

The product vision and phased delivery plan are documented in [Dia4AI Main Vision](docs/DIA4AI-MAIN-VISION.md).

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

Read [Dia4AI Main Vision](docs/DIA4AI-MAIN-VISION.md) for the product direction, two customer pathways with Dia integrated throughout, affordability principles, controlled-autonomy architecture, research references, and delivery estimates. Read [IIA-ROADMAP.md](IIA-ROADMAP.md) for the existing engineering roadmap, implementation details, security boundaries, and production acceptance criteria.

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
