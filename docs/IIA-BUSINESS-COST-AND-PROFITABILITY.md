# IIA Business — Cost and Profitability Plan

Status: internal planning model, not audited accounts or a revenue forecast.
Currency: Nepalese rupees (NPR).
Product boundary: IIA subscriptions and IIA Business implementation services are separate revenue lines. StudyPDF remains a separate product.

## 1. Base assumptions

| Assumption | Monthly value |
|---|---:|
| Paying IIA Pro subscribers | 1,000 |
| Subscription price per user | NPR 1,500 |
| Variable cost per subscriber | NPR 250 |
| Fixed operating costs | NPR 5,000 |
| Marketing budget | NPR 5,000 |
| Founder/staff compensation | NPR 0 |
| Business implementation projects | Excluded from subscription base case |

These are user-provided planning assumptions. The NPR 250 variable cost and NPR 5,000 fixed-cost budget have not been verified against actual usage, invoices, or capacity tests.

## 2. Subscription-only model

| Measure | Monthly | Annualized |
|---|---:|---:|
| Subscription revenue | NPR 1,500,000 | NPR 18,000,000 |
| Variable costs (1,000 × NPR 250) | NPR 250,000 | NPR 3,000,000 |
| Fixed operating costs | NPR 5,000 | NPR 60,000 |
| Marketing | NPR 5,000 | NPR 60,000 |
| Founder/staff compensation | NPR 0 | NPR 0 |
| Total modeled costs | NPR 260,000 | NPR 3,120,000 |
| Operating surplus before omitted costs | NPR 1,240,000 | NPR 14,880,000 |
| Modeled surplus margin | 82.7% | 82.7% |

Formula:
- Revenue = paying subscribers × monthly price.
- Variable costs = paying subscribers × average variable cost per subscriber.
- Modeled surplus = revenue − variable costs − fixed costs − marketing − compensation.

The modeled surplus is not net profit. It excludes payment processing, tax, refunds, chargebacks, foreign exchange, unbudgeted hosting and security, support labor, legal/accounting, depreciation, and founder compensation.

## 3. Payment-fee sensitivity

Illustrative fee assumptions only; these are not quoted processor rates.

| Fee assumption | Monthly fees on NPR 1,500,000 | Surplus after modeled costs and fee |
|---|---:|---:|
| 0% | NPR 0 | NPR 1,240,000 |
| 2% | NPR 30,000 | NPR 1,210,000 |
| 3% | NPR 45,000 | NPR 1,195,000 |
| 5% | NPR 75,000 | NPR 1,165,000 |

Confirm the payment provider's country eligibility, NPR support, settlement currency, foreign-exchange costs, recurring billing support, refunds, and tax reporting before selecting a live payment flow.

## 4. Variable-cost stress test

Assuming 1,000 subscribers, NPR 1,500 price, and NPR 10,000 fixed-plus-marketing spend:

| Variable cost per subscriber | Total variable costs | Monthly surplus before omitted costs |
|---:|---:|---:|
| NPR 250 | NPR 250,000 | NPR 1,240,000 |
| NPR 400 | NPR 400,000 | NPR 1,090,000 |
| NPR 600 | NPR 600,000 | NPR 890,000 |
| NPR 900 | NPR 900,000 | NPR 590,000 |
| NPR 1,100 | NPR 1,100,000 | NPR 390,000 |
| NPR 1,200 | NPR 1,200,000 | NPR 290,000 |
| NPR 1,500 | NPR 1,500,000 | -NPR 10,000 |

This demonstrates why actual per-user usage costs and fair-use controls matter. Heavy users may cost much more than average. "Unlimited" must not be represented as unlimited compute without clear fair-use terms, rate/concurrency controls, abuse prevention, and cost monitoring.

## 5. IIA Business implementation revenue (separate from subscriptions)

Illustrative starting offers to validate with customers:
- AI Workflow Audit: USD 49 one time (existing website offer; confirm local-market fit).
- Business Pilot Sprint: USD 199 one time (existing website offer; confirm scope and local-market fit).
- AI Business Support: USD 99/month (existing website offer; define the monthly support limit).
- Possible custom implementation projects: NPR 15,000, NPR 50,000, and NPR 150,000+ depending on scope; these are proposed estimates, not validated market rates.

Example month with two NPR 50,000 implementation projects:
- Implementation revenue: NPR 100,000.
- Assumed delivery cost at 40%: NPR 40,000.
- Project contribution before general overhead and tax: NPR 60,000.

Combined illustrative month:
- Subscription revenue: NPR 1,500,000.
- Implementation revenue: NPR 100,000.
- Total revenue: NPR 1,600,000.
- Subscription-model costs: NPR 260,000.
- Implementation delivery costs: NPR 40,000.
- Surplus before payment fees, tax, additional overhead and compensation: NPR 1,300,000.

Do not count this project revenue until a signed scope/order and payment are secured. Estimate each project's labor, third-party software, model use, deployment, maintenance, and support before quoting.

## 6. Break-even illustration

With the stated NPR 250 variable cost and NPR 1,500 price, each subscriber contributes NPR 1,250 before payment fees and other omitted per-user expenses. With NPR 10,000 fixed and marketing costs, the simple model's break-even point is:

NPR 10,000 ÷ NPR 1,250 = 8, or 8 paying subscribers.

This is a mathematical break-even under the stated assumptions only. Actual break-even will be higher after payment fees, taxes, support, customer acquisition, refunds, and real infrastructure costs.

## 7. Costs and operating facts to verify

1. Gemini usage: model name, input/output tokens, average request volume, retries, context length, document processing, web search/grounding, and cost by account.
2. Hosting: compute/RAM/CPU capacity, database, disk growth, backups, logs, bandwidth, uptime monitoring, restore testing, and scaling for 1,000 users.
3. Product variable costs: file storage, PDF parsing/indexing, external connectors, email/SMS, support time, abuse/fraud, and customer-specific integrations.
4. Payment operations: eligible provider/account, currency, recurring subscriptions, processor fees, settlement, refunds, disputes, and reconciliation.
5. Legal and finance: business registration, accounting, applicable Nepal taxes, invoices, privacy terms, service terms, refund/cancellation policy, and international customer obligations.
6. People costs: founder time, engineering/maintenance, support, sales, and delivery labor. NPR 0 cash compensation does not mean labor has no economic cost.
7. Acquisition and retention: cost per acquired paying customer, conversion rate, churn, failed renewals, refund rate, and customer lifetime value.
8. Capacity and resilience: load tests, rate limits, provider quotas, queueing, circuit breakers, backups, and recovery from a long shutdown.

## 8. Operating guardrails

- Do not claim 1,000-subscriber capacity until load and recovery tests pass.
- Do not treat Stripe Checkout success as proof of paid entitlement; verify webhooks, persist subscription state, handle cancellation/failed payments, and gate paid features server-side.
- Run Stripe test mode and confirm business/currency eligibility before live billing.
- Measure per-user costs before committing to fixed-price unlimited use.
- Keep StudyPDF separate from IIA and IIA Business in billing, analytics, entitlements, and customer-facing descriptions.
- Keep this profitability model internal. Public-facing pages should show customer pricing, scope, fair-use terms, and service limitations—not internal margins or infrastructure assumptions.

## 9. Monthly management dashboard

Review these metrics monthly:
- Active paying subscribers and recurring revenue.
- Net revenue after refunds and payment fees.
- AI cost per active subscriber and per completed task.
- Hosting and storage costs.
- Gross contribution per subscriber.
- Subscriber churn, failed renewals, and refunds.
- Marketing spend and customer acquisition cost.
- Implementation revenue, delivery cost, and project contribution.
- Support hours and unresolved reliability/security incidents.

Update this plan with actual provider bills, Stripe/payment reports, infrastructure invoices, and production usage before treating it as a budget or profit forecast.
