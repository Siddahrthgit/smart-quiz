export interface RateLimitRecord {
  count: number;
  resetAt: number;
}

export interface RateLimitStorage {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  transaction<T>(callback: (txn: RateLimitStorage) => Promise<T>): Promise<T>;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export async function consumeRateLimit(
  storage: RateLimitStorage,
  bucket: string,
  limit: number,
  windowSeconds: number,
  now = Date.now(),
): Promise<RateLimitDecision> {
  const key = `auth:${bucket}`;
  return storage.transaction(async (txn) => {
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
}
