# Dia4AI Social Autopilot

This adds the first production-safe control plane for autonomous publishing to the existing Dia4AI server.

## Supported channels

- Facebook Pages via Meta Graph API
- Instagram Professional accounts via Meta Graph API
- TikTok via Content Posting API
- YouTube: connector status is present; resumable video upload still needs to be completed before production publishing

## Runtime

Set:

SOCIAL_AUTOPILOT_ENABLED=true

Then configure the required server-side credentials:

YOUTUBE_ACCESS_TOKEN
YOUTUBE_REFRESH_TOKEN
META_ACCESS_TOKEN
META_PAGE_ID
INSTAGRAM_USER_ID
TIKTOK_ACCESS_TOKEN

Never put these credentials in the browser, Git repository, or client-side environment.

The queue is stored at SOCIAL_DATA_DIR/social-autopilot.json. A scheduler or worker should call POST /api/social/run periodically. The endpoint is authenticated.

## Important

Autonomous publishing means the owner has explicitly authorized the connected accounts and the server publishes only queued content at the configured time. It does not bypass platform policies, rate limits, review requirements, or content restrictions.

Before enabling production autopilot, verify each platform's app approval, account eligibility, token lifetime/refresh behavior, and media requirements.
