import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import { handleLogin, handleSignup, type AuthRouteEnv } from "../src/auth-routes";
import { verifyBearerToken } from "../src/auth";

class MemoryDb {
  users = new Map<string, { id: string; name: string; email: string; password: string }>();
  prepare(sql: string) {
    return {
      bind: (...values: unknown[]) => ({
        first: async <T>() => {
          if (sql.includes("SELECT id FROM users")) {
            const email = String(values[0]).toLowerCase();
            const found = [...this.users.values()].find((user) => user.email === email);
            return (found ? { id: found.id } : null) as T | null;
          }
          if (sql.includes("SELECT id,name,email,password FROM users")) {
            const email = String(values[0]).toLowerCase();
            return ([...this.users.values()].find((user) => user.email === email) ?? null) as T | null;
          }
          return null;
        },
        run: async () => ({ success: true }),
      }),
    };
  }
  async batch(statements: Array<{ bind: (...values: unknown[]) => unknown }>) {
    const userStatement = statements[0] as unknown as { bind: (...values: unknown[]) => { values?: unknown[] } };
    // The first insert statement is handled by the D1 batch below through captured bind values.
    const values = (userStatement as unknown as { __values?: unknown[] }).__values;
    void values;
    return [{ success: true }, { success: true }, { success: true }];
  }
}

function testEnv(db: MemoryDb): AuthRouteEnv {
  return {
    DB: db as unknown as NonNullable<AuthRouteEnv["DB"]>,
    JWT_SECRET: "auth-route-test-secret",
    AUTH_RATE_LIMITER: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () => Response.json({ allowed: true, remaining: 9, resetAt: 9999999999 }),
      }),
    },
  };
}

function post(path: string, body: unknown) {
  return new Request("https://staging.example" + path, {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.7" },
    body: JSON.stringify(body),
  });
}

test("signup validates fields before creating an account", async () => {
  const db = new MemoryDb();
  const response = await handleSignup(post("/api/auth/signup", {
    name: " ", email: "bad", password: "short",
  }), testEnv(db));
  assert.equal(response.status, 400);
});

test("login uses generic invalid credentials response for an unknown email", async () => {
  const db = new MemoryDb();
  const response = await handleLogin(post("/api/auth/login", {
    email: "unknown@example.com", password: "not-a-password",
  }), testEnv(db));
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: "Invalid credentials" });
});

test("authentication routes fail closed if the client IP or limiter is unavailable", async () => {
  const db = new MemoryDb();
  const env = testEnv(db);
  const request = new Request("https://staging.example/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "a@example.com", password: "12345678" }),
  });
  const response = await handleLogin(request, env);
  assert.equal(response.status, 503);
});
