# Dia4AI Commerce Ecosystem

Status: commerce implementation is being completed in staged, verified layers. NPR Shop checkout and protected download fulfilment are implemented on this branch; production activation still requires provider credentials, migration and end-to-end verification.

## Customer-facing model

Dia4AI has two separate purchase paths:

1. Dia Pro: NPR 500 for 30 days. Pro unlocks Dia Product Guide, Product Builder and Best Suggestion. A Pro subscription does not include separately priced products. The Shop must show this as Option 1 alongside Option 2 (individual products).
2. Individual products: ready-made products are priced at USD 1–2, with a separately maintained NPR price for Nepal. Customers can use Buy Now, add multiple products to a cart, update quantities, remove items, or checkout the cart as one order.

Custom professional work is not a ready-made $1–$2 product. It requires a scoped quote and explicit customer approval before payment.

## Product integrity

Every published catalogue item must have a verified owner/distribution right, product type, description, genuine sample where available, compatibility, limitations, licence summary, delivery method and a real fulfilment route.

Product types:
- download: owned/authorized file; server-side download grant only after verified payment.
- license: authorized licence/key or provider fulfilment; state term, seats, renewals and restrictions.
- external: partner/affiliate referral; checkout occurs with the provider and commission is disclosed.

Only ready, owned/authorized downloadable assets can be marked fulfillment_status=ready. Do not publish illustrative artwork as a customer sample. Do not list custom services as $1–$2 downloadable products.

## Commerce data model

SQLite schema v5 adds:
- shop_products: catalogue metadata, USD cents and NPR paisa price, licensing, sample and asset keys, publication state.
- shopping_carts / shopping_cart_items: persistent per-user cart with quantity limits.
- shop_orders / shop_order_items: immutable purchase snapshots, currency-specific totals and idempotency keys.
- shop_download_grants: entitlement records intended for verified paid downloads.

Prices are stored in minor units (USD cents, NPR paisa). NPR and USD prices are separately maintained, not silently inferred from a stale exchange rate. Currency, unit prices, tax and total must be shown before payment confirmation.

## API foundation

- GET /api/shop/products — published catalogue.
- GET /api/shop/cart — authenticated user's active cart and both currency subtotals.
- POST /api/shop/cart/items — add a published product, quantity 1–10.
- PATCH /api/shop/cart/items/:itemId — update quantity (0 removes).
- DELETE /api/shop/cart/items/:itemId — remove item.
- POST /api/shop/orders — create an idempotent pending order from cart or a single product (Buy Now).

Order creation does not mean payment succeeded. Orders remain pending_payment until a payment provider verifies the exact amount, currency, order reference and successful status server-side.

## Product intelligence layer

Dia Product Inspector evaluates published evidence against the customer's stated workload, environment, frequency, budget and must-have requirements. It intentionally does not invent reviews, failure rates, warranty coverage or future costs. The long-term evidence connector should ingest permitted official sources, partner feeds and licensed research, then attach source and timestamp to each claim.

The product model is therefore:

`Product -> evidence -> capability/limitation inspection -> usage-condition fit -> total-cost analysis -> recommendation -> create/customize`

For physical products such as vehicles or machinery, this is analogous to a mechanic's checklist: age, model, workload, environment, maintenance history, known failure points, parts/service availability and future ownership cost. The software cannot physically inspect a machine unless a trusted diagnostic input is provided, so it must label remote assessments accordingly.

## Payment and fulfilment implemented on the commerce branch

- NPR orders: Khalti initiation and server-side lookup validation against exact pidx, order ID and amount.
- USD orders: Stripe Checkout Session with server-side signed webhook verification, exact order/session reference and amount validation.
- Paid downloadable products: atomic order fulfilment creates time-limited download grants.
- Protected downloads: authenticated user, paid order, grant expiry and download-count checks; storage paths are not exposed publicly.
- Account order history: persisted Shop orders and immutable item snapshots.
- Admin catalogue: protected product create/update and asset upload workflow.

## Required next stages before selling

1. Apply SQLite migration v5 in a controlled backup-first deployment.
2. Add a protected product administration/import workflow; publish only verified items with exact asset keys or licensed fulfilment details.
3. Connect Khalti for NPR orders and a supported international provider for USD orders. Use provider webhooks/lookups, idempotency, reconciliation and refunds.
4. On verified payment only, atomically mark order paid and create download grants for owned files; external and licence products use their authorized fulfilment path. This branch implements the owned-download path; licence/external fulfilment remains provider-specific.
5. Serve downloads through an authenticated endpoint that checks user, paid order, grant expiry and download limit. Never expose storage paths or permanent public asset URLs.
6. Add account purchase history, re-downloads, receipt, support/refund flow and order notifications.
7. Test concurrency, replayed callbacks, wrong currency/amount, duplicate payment, expired grant, cross-user access and abandoned carts.
8. Run CI, deploy to staging, execute sandbox payment tests, then production smoke tests. Do not claim the store is live before these pass.

## Security invariants

- The server is the source of truth for product prices and order totals; ignore client-supplied amounts.
- Cart and order ownership is always checked against the authenticated user.
- Payment callbacks never unlock a product by redirect parameter alone.
- A pending order cannot create a download grant.
- Order item snapshots preserve what the customer purchased even if catalogue metadata changes later.
- Never store raw card data or provider secrets in product/order records.
