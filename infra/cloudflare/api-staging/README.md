# Dia4AI staging API Worker

This is a deliberately separate Cloudflare Worker entry point. It does **not** import or run the existing Express server.

## Current scope

- `GET /api/health` and `HEAD /api/health` return a staging health response.
- `POST /api/auth/signup` validates the legacy auth fields, hashes passwords with bcryptjs cost 10, and creates the user, personal workspace, and owner membership in one D1 batch.
- `POST /api/auth/login` verifies the existing bcrypt password hashes and returns a seven-day HS256 bearer token.
- `GET /api/auth/me` verifies an HS256 bearer JWT with Web Crypto and loads the current user from D1.
- Signup and login use the `AUTH_RATE_LIMITER` Durable Object binding: 10 attempts per client IP per 15-minute window, tracked independently for each endpoint. The client IP is SHA-256 hashed before selecting the Durable Object; raw IP addresses are not persisted by this limiter.
- Authentication fails closed when the client IP or rate-limiter binding is unavailable.
- The Durable Object uses SQLite-backed persistent storage and an atomic storage transaction for its counter.
- The Worker exports the Durable Object class and includes the initial SQLite-class migration in Wrangler configuration.

## Not configured yet

- The staging D1 database binding and `JWT_SECRET` secret.
- A deployed Worker or staging URL.
- A production hostname, production DNS changes, or imported user data.

Do not point production clients at this Worker until the latest CI checks pass, staging D1 and secrets are configured, and signup/login/current-user flows have been verified against an isolated staging environment.

## Local runtime check

From the repository root:

```sh
npx --yes wrangler@4 dev --config infra/cloudflare/api-staging/wrangler.jsonc
```

Then check `http://127.0.0.1:8787/api/health`. For authenticated routes, first configure a local D1 database and a local `JWT_SECRET`; do not use production credentials.

## Staging deployment sequence

1. Pass the Worker dry-run and automated auth/rate-limit tests.
2. Create an isolated staging D1 database and apply the checked-in migrations.
3. Configure the D1 binding and set `JWT_SECRET` as a Worker secret (never commit or paste it into chat).
4. Deploy only the staging Worker and test signup, login, rate limiting, and `/api/auth/me`.
5. Connect the frontend to staging after the API passes those checks.

Production DNS must remain unchanged until staging is proven end-to-end and the production cutover is explicitly approved.
