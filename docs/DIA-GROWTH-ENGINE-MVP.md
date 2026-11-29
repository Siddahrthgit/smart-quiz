# Dia Growth Engine — MVP 1

## Purpose

A private, admin-only workspace for turning market research into a traceable prospect pipeline and approval-controlled campaign drafts.

## Included in this first implementation

- Admin-protected `GET /api/growth` summary, lead list and campaign list.
- Create a prospect with company, industry, country, public business contact details (optional), source URL, identified need, product fit, score and verification date.
- Update prospect stage and a persistent `doNotContact` suppression flag.
- Duplicate protection by normalized company name + country.
- Create campaign drafts for Google Search, Meta, LinkedIn, TikTok, YouTube or organic channels.
- Campaign status workflow: draft → ready for approval → approved / paused / completed.
- Private admin page at `/admin/growth`.

## Explicitly not automated

This MVP does not scrape websites, collect private personal contact details, send messages, publish advertisements, connect to ad accounts, spend money, or claim campaign performance. Approval status is an internal record only; it does not execute a campaign.

## Data and operations

- Records are stored in `GROWTH_DATA_FILE`, defaulting to `data/dia-growth.json`, written with owner-only file permissions and atomic replacement.
- Back up this file with the application data. For multi-instance deployments or higher-volume use, migrate these records to dedicated SQLite tables before scaling.
- Restrict admin accounts using the existing `ADMIN_EMAILS` environment variable.
- Keep the Growth Engine behind the same authenticated admin session used by the existing admin pages.
- Treat public business contact data as regulated operational data: retain the source URL and verification date, collect only what is needed, honor opt-outs and applicable marketing rules, and maintain suppression status.

## First operating procedure

1. Add a small number of manually researched business prospects.
2. Verify each company's website and source URL.
3. Record one specific business need and one matching Dia4AI product.
4. Create a campaign draft tied to a real product page and sample.
5. Review claims, audience, landing page, budget ceiling and local advertising rules.
6. Only after separate human approval and ad-platform integration should a campaign be published.
7. Track qualified leads and paid orders; do not optimize on impressions alone.

## Release gates before production use

- Run server and web builds plus the full server test suite.
- Add automated route tests for non-admin denial, malformed input, duplicate leads, opt-out persistence, and campaign status validation.
- Confirm the deployed admin email allowlist and backup/restore of the growth data file.
- Add consent/retention documentation and a deletion procedure.
- Add ad-platform attribution and actual order reconciliation before reporting CAC or ROAS.

## API shape

- `GET /api/growth`
- `POST /api/growth/leads`
- `PATCH /api/growth/leads/:id`
- `POST /api/growth/campaigns`
- `PATCH /api/growth/campaigns/:id`

All routes require a valid bearer token whose email is included in `ADMIN_EMAILS`.
