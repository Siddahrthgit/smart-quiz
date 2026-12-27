interface RateLimitRecord {
  count: number;
  resetAt: number;
}

interface DurableStorage {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  transaction<T>(callback: (txn: DurableStorage) => Promise<T>): Promise<T>;
}

interface DurableObjectState {
  storage: DurableStorage;
}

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
export class AuthRateLimiter {
  constructor(
    private readonly state: DurableObjectState,
    private readonly env: RateLimitEnv,
  ) {}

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
    const key = `auth:${input.bucket}`;

    const result = await this.state.storage.transaction(async (txn) => {
      const current = await txn.get<RateLimitRecord>(key);
      const record = !current || current.resetAt <= now
        ? { count: 1, resetAt: now + windowSeconds * 1000 }
        : { count: current.count + 1, resetAt: current.resetAt };
      await txn.put(key, record);
      return {
        allowed: record.count <= limit,
        remaining: Math.max(0, limit - record.count),
        resetAt: record.resetAt,
      };
    });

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
