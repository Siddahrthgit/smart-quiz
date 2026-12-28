import assert from "node:assert/strict";
import { test } from "node:test";
import { consumeRateLimit, type RateLimitStorage } from "../src/rate-limit-core";

class MemoryStorage implements RateLimitStorage {
  values = new Map<string, unknown>();
  async get<T>(key: string): Promise<T | undefined> {
    return this.values.get(key) as T | undefined;
  }
  async put<T>(key: string, value: T): Promise<void> {
    this.values.set(key, value);
  }
  async transaction<T>(callback: (txn: RateLimitStorage) => Promise<T>): Promise<T> {
    return callback(this);
  }
}

test("allows ten attempts and blocks the eleventh", async () => {
  const storage = new MemoryStorage();
  for (let i = 0; i < 10; i++) {
    const result = await consumeRateLimit(storage, "login", 10, 900, 1_000);
    assert.equal(result.allowed, true);
    assert.equal(result.remaining, 9 - i);
  }
  const blocked = await consumeRateLimit(storage, "login", 10, 900, 1_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.resetAt, 901_000);
});

test("keeps signup and login counters separate", async () => {
  const storage = new MemoryStorage();
  assert.equal((await consumeRateLimit(storage, "login", 1, 900, 1_000)).allowed, true);
  assert.equal((await consumeRateLimit(storage, "signup", 1, 900, 1_000)).allowed, true);
  assert.equal((await consumeRateLimit(storage, "login", 1, 900, 1_000)).allowed, false);
});

test("starts a new window after the previous one expires", async () => {
  const storage = new MemoryStorage();
  await consumeRateLimit(storage, "login", 1, 60, 1_000);
  const nextWindow = await consumeRateLimit(storage, "login", 1, 60, 61_001);
  assert.equal(nextWindow.allowed, true);
  assert.equal(nextWindow.remaining, 0);
  assert.equal(nextWindow.resetAt, 121_001);
});
