# Dia4AI — One AI. Every Possibility.

Dia4AI is the product brand for the existing IIA application: one affordable AI ecosystem built around three connected pillars — AI Shop (ready-made products), Dia Assistant (everyday personal and work support), and AI Customization & Creation (personalized workflows and, as capabilities mature, applications). The existing Next.js frontend and Express/TypeScript API remain a single self-hostable modular monolith in one Docker deployment.

The product vision and phased delivery plan are documented in [Dia4AI Main Vision](docs/DIA4AI-MAIN-VISION.md).

**Important:** the current branch is an active MVP foundation, not a complete production AI agent. Gemini-backed chat and public Dia routes, PDF text extraction/page retrieval, and a narrow allowlisted capability executor exist. User and payment records still rely on JSON-file persistence; semantic document retrieval, broad executable tools, complete tenant isolation, payment lifecycle automation, and end-to-end production assurance remain incomplete.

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

Read [Dia4AI Main Vision](docs/DIA4AI-MAIN-VISION.md) for the product direction, three pillars, customer journeys, affordability principles, controlled-autonomy architecture, research references, and delivery estimates. Read [IIA-ROADMAP.md](IIA-ROADMAP.md) for the existing engineering roadmap, implementation details, security boundaries, and production acceptance criteria.

## Principles

- Keep the web app and API in one repository.
- Use Google Gemini as the planned default model provider; keep API keys server-side.
- Treat public repositories as references/dependencies, not code to copy blindly.
- Do not claim a feature works until it is implemented and tested.
- Keep uploaded documents private by default and persist application data durably before production use.
- Local Docker can be free; model inference, hosted services, and always-on hosting may have quotas or costs.


## Dia4AI commercial direction

The current product direction has three connected pillars: AI Shop, Dia Assistant, and AI Customization & Creation. Pricing is intentionally undecided while customer needs, Gemini usage, infrastructure costs, payment fees, and affordability are researched.

Do not use legacy package prices, old subscription amounts, or fixed-price checkout assumptions as current offers. Any future paid product or service must show its scope, availability, usage limits, delivery terms, and total price before the customer commits. A payment is not considered complete until the server verifies it and the promised fulfilment path is ready.

## IIA Business cost and profitability plan

The internal planning model is documented in [IIA-BUSINESS-COST-AND-PROFITABILITY.md](docs/IIA-BUSINESS-COST-AND-PROFITABILITY.md). It separates IIA Unlimited subscription economics from IIA Business implementation revenue, includes cost and payment-fee sensitivity scenarios, and lists items that must be verified against real usage and invoices. This is an internal planning estimate, not audited financial data; do not publish internal margin assumptions on customer-facing pages.
