import assert from "node:assert/strict";
import { test } from "node:test";
import { AuthRateLimiter } from "../src/rate-limiter";

class MemoryStorage {
  values = new Map<string, unknown>();
  async get<T>(key: string): Promise<T | undefined> {
    return this.values.get(key) as T | undefined;
  }
  async put<T>(key: string, value: T): Promise<void> {
    this.values.set(key, value);
  }
  async transaction<T>(callback: (txn: this) => Promise<T>): Promise<T> {
    return callback(this);
  }
}

function limiter(limit = 10, windowSeconds = 900) {
  const storage = new MemoryStorage();
  const instance = new AuthRateLimiter(
    { storage } as never,
    { AUTH_RATE_LIMIT: { limit, windowSeconds } },
  );
  return { storage, instance };
}

function consume(instance: AuthRateLimiter, bucket = "login") {
  return instance.fetch(new Request("https://rate-limit.internal/consume", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bucket }),
  }));
}

test("allows the first ten authentication attempts", async () => {
  const { instance } = limiter();
  for (let attempt = 0; attempt < 10; attempt++) {
    const response = await consume(instance);
    assert.equal(response.status, 200);
    const body = await response.json() as { allowed: boolean; remaining: number };
    assert.equal(body.allowed, true);
    assert.equal(body.remaining, 9 - attempt);
  }
});

test("blocks the eleventh attempt and returns retry-after", async () => {
  const { instance } = limiter();
  for (let attempt = 0; attempt < 10; attempt++) await consume(instance);
  const response = await consume(instance);
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get("retry-after")) > 0);
  const body = await response.json() as { allowed: boolean; remaining: number };
  assert.equal(body.allowed, false);
  assert.equal(body.remaining, 0);
});

test("keeps login and signup counters separate", async () => {
  const { instance } = limiter(1);
  assert.equal((await consume(instance, "login")).status, 200);
  assert.equal((await consume(instance, "signup")).status, 200);
  assert.equal((await consume(instance, "login")).status, 429);
});

test("rejects invalid bucket names and unsupported methods", async () => {
  const { instance } = limiter();
  const invalid = await instance.fetch(new Request("https://rate-limit.internal/consume", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bucket: "../users" }),
  }));
  assert.equal(invalid.status, 400);
  const wrongMethod = await instance.fetch(new Request("https://rate-limit.internal/consume"));
  assert.equal(wrongMethod.status, 404);
});
