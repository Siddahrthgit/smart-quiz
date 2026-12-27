# Dia4AI staging API Worker

This is a deliberately separate Cloudflare Worker entry point. It does **not** import or run the existing Express server.

## Current scope

- `GET /api/health` and `HEAD /api/health` return a small staging health response.
- Other paths return 404.
- No D1, R2, Queue, Workflow, production hostname, secrets, or user data are configured.
- No production API routes have been ported yet.

## Local runtime check

From the repository root:

```sh
npx --yes wrangler@4 dev --config infra/cloudflare/api-staging/wrangler.jsonc
```

Then check `http://127.0.0.1:8787/api/health`.

## Staging deployment

The Worker is configured for a `workers.dev` preview name and has no custom domain or route binding. Do not deploy it or connect the frontend until the compatibility checks pass and the staging endpoint is explicitly reviewed. Production DNS must remain unchanged.

The next API migration step is to port only a read-only route behind a Workers-native handler, with tests, before introducing D1 or R2.
