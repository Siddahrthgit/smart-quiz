# Dia4AI Social Autopilot

This is an early controlled scheduling foundation for social publishing in the existing Dia4AI server. It is not production-ready until each platform's final status, permissions, retry and recovery behavior are verified.

## Supported channels

- Facebook Pages via Meta Graph API
- Instagram Professional accounts via Meta Graph API
- TikTok via Content Posting API; the current adapter records `processing` after TikTok accepts an initialization request and does not claim the video is live.
- YouTube: unsupported until the resumable video-upload adapter is implemented; credentials alone do not make it available.

## Runtime

Set:

SOCIAL_AUTOPILOT_ENABLED=true
SOCIAL_AUTOPILOT_RUNNER_TOKEN=<a unique high-entropy server-side secret>

Then configure the required server-side credentials:

YOUTUBE_ACCESS_TOKEN
YOUTUBE_REFRESH_TOKEN
META_ACCESS_TOKEN
META_PAGE_ID
INSTAGRAM_USER_ID
TIKTOK_ACCESS_TOKEN

Never put these credentials or the runner token in the browser, Git repository, or client-side environment.

The queue is stored at SOCIAL_DATA_DIR/social-autopilot.json. Each new post is tagged with the authenticated owner's user ID, and the user-facing list endpoint returns only that owner's posts. Legacy queue entries without an owner are intentionally excluded from user views and automated publishing; review or migrate them manually before enabling the worker.

A trusted scheduler or worker calls POST /api/social/run with the x-social-runner-token header. Ordinary user JWTs cannot trigger the global publishing worker. Keep the runner token only in the scheduler's server-side secret store and rotate it if exposed.

## Important

Autonomous publishing means the owner has explicitly authorized the connected accounts and the server publishes only queued content at the configured time. It does not bypass platform policies, rate limits, review requirements, or content restrictions.

Before enabling production autopilot, verify each platform's app approval, account eligibility, token lifetime/refresh behavior, media requirements, and final publication-status reconciliation. TikTok `processing` records currently require a future status-polling integration before they can be promoted to `published`; YouTube remains unavailable. Keep SOCIAL_AUTOPILOT_ENABLED=false until those checks and tenant-isolation tests pass.
