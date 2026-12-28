import { consumeRateLimit, type RateLimitStorage } from "./rate-limit-core";

interface RateLimitEnv {
  AUTH_RATE_LIMIT?: {
    limit?: number;
    windowSeconds?: number;
  };
}

/**
 * One Durable Object instance is selected per hashed client address.
 * Each endpoint has its own atomic fixed-window counter.
 */
interface DurableObjectState {
  storage: RateLimitStorage;
}

/**
 * Cloudflare Durable Object legacy constructor API. Keeping this class free of
 * the cloudflare:workers runtime import also lets Node run the pure route tests.
 */
export class AuthRateLimiter {
  private readonly storage: RateLimitStorage;
  private readonly env: RateLimitEnv;

  constructor(state: DurableObjectState, env: RateLimitEnv) {
    this.storage = state.storage;
    this.env = env;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/consume") {
      return new Response("Not found", { status: 404 });
    }

    let input: { bucket?: unknown };
    try {
      input = await request.json() as { bucket?: unknown };
    } catch {
      return Response.json({ message: "Invalid rate-limit request." }, { status: 400 });
    }
    if (typeof input.bucket !== "string" || !/^[a-z-]{1,40}$/.test(input.bucket)) {
      return Response.json({ message: "Invalid rate-limit bucket." }, { status: 400 });
    }

    const limit = this.env.AUTH_RATE_LIMIT?.limit ?? 10;
    const windowSeconds = this.env.AUTH_RATE_LIMIT?.windowSeconds ?? 900;
    const now = Date.now();
    const result = await consumeRateLimit(
      this.storage,
      input.bucket,
      limit,
      windowSeconds,
      now,
    );

    const retryAfter = Math.max(1, Math.ceil((result.resetAt - now) / 1000));
    return Response.json(
      {
        allowed: result.allowed,
        remaining: result.remaining,
        resetAt: Math.ceil(result.resetAt / 1000),
      },
      {
        status: result.allowed ? 200 : 429,
        headers: {
          "cache-control": "no-store",
          "retry-after": String(retryAfter),
        },
      },
    );
  }
}
