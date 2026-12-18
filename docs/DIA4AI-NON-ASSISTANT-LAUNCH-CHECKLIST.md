# Dia4AI — Non-Assistant Launch Readiness

Status: implementation checklist; not a production certification  
Primary customer entry: https://dia4ai.com/app  
Explicit exclusion: do not change the Dia assistant model, prompts, conversation engine, or assistant behavior in this workstream.

## Product experience

- [x] Keep the existing Next.js + Express modular monolith and current app route.
- [x] Add a minimized-by-default desktop sidebar with expand/collapse control.
- [x] Preserve the existing Dia assistant section and place the product collection beneath it.
- [x] Check the existing account entitlement endpoint before showing the product collection.
- [x] Gate the Shop UI on the same verified entitlement check.
- [x] Show the intended US$4 / 30-day collection subscription without pretending checkout is active.
- [ ] Run frontend typecheck/build and browser acceptance tests.
- [ ] Verify keyboard access, small-screen layout, navigation, expired sessions and entitlement refresh.

## Product collection and marketplace

- [x] Add Marketplace as a product-collection category.
- [x] Add the master-plan detail view and six marketplace domains:
  - Products and materials
  - Tools and equipment
  - Professional services
  - Digital products
  - Projects and contracts
  - People and skills
- [x] Record the four participant roles: buyers, sellers, service providers and contractors.
- [x] Record AI marketplace functions, BOQ-to-supplier workflow, buyer/seller acquisition, source-backed lead policy, proposed commission, six phases and first 30-day validation plan.
- [x] Label marketplace functionality as planned rather than live.
- [ ] Build real marketplace persistence and APIs for seller profiles, listings, buyer requirements, quotations, conversations, orders and moderation.
- [ ] Add ownership checks, role permissions, audit records, spam/abuse controls and privacy rules.
- [ ] Add verified supplier and buyer onboarding; source-backed lead import only.
- [ ] Implement matching and quotation workflows only after real listing/requirement records exist.
- [ ] Add order lifecycle and dispute workflows before any marketplace commission is collected.

## Subscription, checkout and fulfilment

- [x] Reuse the authenticated `/api/payments/entitlement` status endpoint for the UI gate.
- [x] Do not grant access from a browser redirect.
- [x] Keep checkout disabled while provider verification and fulfilment are incomplete.
- [ ] Confirm the commercial offer: US$4 for 30 days, including local currency display and tax/fee treatment.
- [ ] Select and configure the supported payment provider(s) and obtain the merchant credentials outside source control.
- [ ] Implement signed provider event/callback verification, idempotent payment records, entitlement activation/expiry, cancellation, refund and reconciliation.
- [ ] Add server-side authorization to every paid product, file, download and premium action.
- [ ] Add payment tests for duplicate, replayed, failed, expired, refunded and out-of-order events.
- [ ] Publish customer-facing scope, fair-use limits, support, cancellation and refund terms before checkout activation.

### Existing payment constraint

The current repository has a legacy 30-day entitlement model whose historical Khalti price is NPR 500. New Khalti initiation returns HTTP 410 and the business Stripe checkout returns HTTP 503. The proposed US$4 offer is therefore not yet purchasable. Do not enable checkout or equate an old entitlement with a new US$4 payment until the pricing and provider lifecycle are reconciled.

## Trust, security and operations

- [ ] Audit account/workspace ownership on every product, project, file, export and admin endpoint.
- [ ] Add email verification, password reset, session revocation/rotation and admin MFA as required for launch.
- [ ] Verify production SQLite migration, backups, restore, concurrency and database integrity.
- [ ] Verify upload limits, private file storage, download authorization and deletion.
- [ ] Add marketplace moderation, seller verification states, report/block handling and audit history.
- [ ] Verify rate limits, request IDs, redacted logs, readiness checks and error monitoring.
- [ ] Run dependency audit, backend tests, frontend typecheck/build, Docker build and end-to-end smoke tests.
- [ ] Verify the actual production VPS commit, reverse proxy, environment secrets, volumes, HTTPS, backups and rollback before deployment.

## Commercial and safety rules

- The proposed marketplace commission is 5% only on successfully completed, verified eligible transactions, after both parties accept disclosed terms. It is not an active fee.
- Never invent buyers, suppliers, quotations, availability, business contact details or source evidence.
- External messages, publishing and financial actions require explicit user authorization.
- Do not build escrow or payment holding until provider, legal and settlement arrangements are verified.
- Construction and engineering in Nepal is the first launch vertical; the category model should support later expansion.
- A feature is not launch-ready merely because a page, button, registry item or AI-generated draft exists. Require real implementation, tests and operational evidence.

## Release definition

The non-assistant product is ready only when all checked-out customer journeys work end-to-end: account access, subscription verification, product discovery, buyer/seller workflows, quote and order lifecycle, admin moderation, secure payment fulfilment, support/refund handling, privacy controls, backups and production deployment. Until then, unavailable functionality must remain clearly marked as pending or planned.
