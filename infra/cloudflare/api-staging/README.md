# Dia4AI staging API Worker

This is a deliberately separate Cloudflare Worker entry point. It does **not** import or run the existing Express server.

## Current scope

- `GET /api/health` and `HEAD /api/health` return a small staging health response.
- `GET /api/auth/me` verifies an existing HS256 bearer JWT with Web Crypto and loads the current user from D1.
- The current-user route returns 503 until both the `DB` D1 binding and `JWT_SECRET` secret are configured.
- Other paths return 404.
- No remote D1 binding, production hostname, secrets, or user data are configured yet.
- Signup and login have not yet been ported; do not point production clients at this Worker.

## Local runtime check

From the repository root:

```sh
npx --yes wrangler@4 dev --config infra/cloudflare/api-staging/wrangler.jsonc
```

Then check `http://127.0.0.1:8787/api/health`.

## Staging deployment

The Worker is configured for a `workers.dev` preview name and has no custom domain or route binding. Do not connect the frontend until the staging D1 database and secret are configured and the authentication flow is fully tested. Production DNS must remain unchanged.

The current-user route is the first read-only API port. Next steps are to add automated Worker runtime tests, then port signup/login with password-hash compatibility and duplicate-email protection before deploying an authenticated staging API.
