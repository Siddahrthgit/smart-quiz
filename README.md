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


## IIA Business and Stripe Checkout

The business landing page is available at `/business`. It describes a staged AI integration process, includes a local-only integration briefing form, and offers fixed-scope starting options. The briefing is not transmitted automatically; the user must send it to IIA through the linked Instagram account.

To enable payments, configure these server-side environment variables in the deployment environment:

- `STRIPE_SECRET_KEY`: a Stripe secret key. Start with a Stripe test-mode key and test checkout before enabling live payments. Never expose this key in frontend variables or commit it.
- `IIA_PUBLIC_URL`: the canonical public HTTPS origin used for Stripe success and cancellation redirects (for example, `https://dia4ai.com`).

The server creates Stripe Checkout Sessions for three fixed offers: a $49 one-time AI Workflow Audit, a $199 one-time Business Pilot Sprint, and $99/month AI Business Support. Checkout requests are rate-limited and use server-defined amounts; the browser cannot set the price. If `STRIPE_SECRET_KEY` is absent, checkout returns a clear configuration response and directs users to IIA's contact channel rather than pretending a payment succeeded.

Important operating notes:
- These offers are service engagements, not automatic access entitlements to the IIA app. A successful checkout still needs human confirmation of scope and onboarding.
- Verify payments and subscription status in Stripe before delivering paid work. This implementation does not yet include an automated Stripe webhook, account entitlement provisioning, refunds, tax calculation, or subscription self-service.
- Treat the published prices as launch prices that the business owner must confirm before enabling live checkout. Third-party software, model usage, hosting, and larger custom integrations are not included unless agreed in writing.
- Use Stripe test mode first. Do not switch to live payments until business details, service terms, privacy handling, cancellation/refund terms, and customer support processes are ready.

## IIA Business cost and profitability plan

The internal planning model is documented in [IIA-BUSINESS-COST-AND-PROFITABILITY.md](docs/IIA-BUSINESS-COST-AND-PROFITABILITY.md). It separates IIA Unlimited subscription economics from IIA Business implementation revenue, includes cost and payment-fee sensitivity scenarios, and lists items that must be verified against real usage and invoices. This is an internal planning estimate, not audited financial data; do not publish internal margin assumptions on customer-facing pages.
