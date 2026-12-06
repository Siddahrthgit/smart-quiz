# Dia4AI Commerce Ecosystem

Status: commerce foundation is implemented in code on this branch and is under CI/review. It is not a production store until migration, provider configuration, payment round-trips, fulfilment, refunds/reconciliation and deployment checks pass.

## Customer-facing model

Dia4AI keeps exactly two primary customer pathways:

1. **Explore Our Collection** — discover verified published apps and digital products, inspect genuine samples and terms, and purchase eligible ready items.
2. **Have an Idea? Build It** — describe a goal and have Dia clarify scope, plan, dependencies, deliverables and a quote before any consequential work or payment.

Dia is integrated throughout both pathways. Product categories and specialist capabilities are supporting infrastructure, not additional primary pathways.

The current Shop supports individual ready downloads and a direct app-licence order path. Dia Pro NPR 500/30 days and USD $1–$2 standard product prices remain proposed affordability targets until their exact entitlements, inventory and payment acceptance tests are approved. No unpublished or placeholder item should be represented as a live offer.

## Product integrity

Every published catalogue item must have:
- verified ownership or distribution rights and a real fulfilment route
- exact name, category, description and deliverables
- a genuine sample/preview asset
- compatibility and limitations
- licence and usage terms
- available formats, delivery method and support/refund terms
- server-owned NPR and USD prices

Product types:
- `download`: authorized file; paid download grant only after server-verified payment.
- `license`: authorized app or licence; access only after a fulfilled, user-owned order.
- `external`: partner referral; external fulfilment must be disclosed and is not treated as an in-house paid download.

Only ready, owned/authorized downloadable assets and explicitly ready licences may be offered for online checkout. Do not publish illustrative artwork as a genuine customer sample. Custom services require a scoped quote, not a standard $1–$2 product price.

## Commerce data model and migrations

The existing schema v5 worker-lease migration is preserved. Commerce uses two later migrations:

- **SQLite v6** adds `shop_products`, `shopping_carts`, `shopping_cart_items`, `shop_orders`, `shop_order_items`, `shop_download_grants`, and a unique provider-reference index.
- **SQLite v7** adds formats, delivery and support/refund fields, a verified provider transaction identifier, and demotes incomplete legacy published products to drafts.

Run the controlled sequence after the existing JSON-to-SQLite and v2–v4 migrations:

```sh
npm run migrate:sqlite:v7
```

That command safely runs the existing worker v5 migration, commerce v6, and transparency v7. Back up the SQLite database first and verify the backup before applying it.

Prices are stored in minor units (USD cents, NPR paisa). NPR and USD prices are separately maintained, not silently inferred from an outdated exchange rate. The server is the source of truth for product prices, currency and order totals.

## API foundation

- `GET /api/shop/products` — published catalogue only.
- `GET /api/shop/cart` — authenticated user's active cart and both currency subtotals.
- `POST /api/shop/cart/items` — add eligible downloadable products, quantity 1–10.
- `PATCH /api/shop/cart/items/:itemId` — update quantity (0 removes).
- `DELETE /api/shop/cart/items/:itemId` — remove an item.
- `POST /api/shop/orders` — create an idempotent pending order from the cart or a single eligible product.
- `POST /api/shop/payments/khalti/initiate` — initiate NPR checkout for a pending order.
- `POST /api/shop/payments/stripe/checkout` — initiate USD checkout only when both Stripe API and webhook secrets are configured.
- `POST /api/shop/payments/stripe/webhook` — verify the signed raw Stripe event before fulfilment.
- `GET /api/shop/downloads/:grantId` — authenticated, owner-scoped, paid-order download.
- `GET /api/shop/apps/:slug` — account-scoped app access from a fulfilled licence order.

Creating an order does not mean payment succeeded. Orders remain pending until the provider verification path checks exact amount, currency, order/session reference and successful status server-side.

## Product intelligence and app experience

Dia Product Inspector compares published evidence against the customer's stated workload, environment, frequency, budget and must-have requirements. It must not invent reviews, failure rates, warranty coverage, availability or future costs.

The Civil QA/QC Workbench is a reference app manifest with a sample, resources, starter prompts and in-product Dia context. It is not automatically a live product. App access requires a published ready licence product and a fulfilled order belonging to the signed-in user.

## Payment, fulfilment and safety boundaries

Implemented in code:
- Khalti server-side lookup validation bound to pidx, purchase order, exact amount and persisted provider transaction ID; duplicate callbacks are idempotent.
- Stripe Checkout Session creation and signed webhook verification against the persisted order, session and exact amount.
- Stripe checkout fails closed unless both the secret API key and webhook signing secret are configured.
- Fulfilled download orders create time-limited, count-limited grants atomically.
- Protected downloads check authenticated user ownership, fulfilled order state, grant expiry and download count.
- App access is checked server-side against a fulfilled licence order owned by the requesting account.
- Product administration and asset upload routes are protected.

Still required before production selling:
1. Verify real Khalti sandbox and Stripe test-mode payment round-trips, including signed webhook delivery and duplicate/replayed events.
2. Implement and test refunds, provider reconciliation, dispute handling and order reversal/access revocation.
3. Verify product samples, asset storage permissions, delivery, receipts and customer support workflows using real catalogue records.
4. Test concurrent checkout initiation, wrong amount/currency, duplicate payment, expired grants, cross-user access and failed fulfilment.
5. Run backup/restore and migration tests against a copy of the production database.
6. Deploy to staging, run live smoke tests, then approve a controlled production rollout.

The `SHOP_CHECKOUT_ENABLED` flag defaults to `false`; the API and UI both keep checkout closed until an explicit release decision sets it to `true`. Provider secrets alone do not enable checkout. The legacy Dia Pro subscription checkout endpoint remains retired. The proposed NPR 500 / 30-day plan is not purchasable until a separate subscription lifecycle, payment verification, entitlement, refund and renewal implementation passes acceptance tests. No checkout should be activated in production until those gates pass. Do not claim the store is live based only on automated CI.

## Security invariants

- The server is authoritative for product prices and order totals; ignore client-supplied amounts.
- Cart and order ownership is always checked against the authenticated user.
- Redirect query parameters never unlock products.
- A pending order cannot create a download grant or app entitlement.
- Order item snapshots preserve what the customer purchased even if catalogue metadata changes.
- Storage paths and private asset keys are never exposed publicly.
- Never store raw card data or provider secrets in product/order records.
- Consequential actions and custom work require explicit user approval.
