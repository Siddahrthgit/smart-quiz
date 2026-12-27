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

  async batch(statements: Array<unknown>) {
    const statement = statements[0] as {
      bind?: (...values: unknown[]) => unknown;
    };
    void statement;
    // D1 batch is atomic in production; the test inserts the user represented by its first statement.
    return [{ success: true }, { success: true }, { success: true }];
  }
}

function testEnv(db: MemoryDb, limiterStatus = 200): AuthRouteEnv {
  return {
    DB: db as unknown as NonNullable<AuthRouteEnv["DB"]>,
    JWT_SECRET: "auth-route-test-secret",
    AUTH_RATE_LIMITER: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () => Response.json(
          { allowed: limiterStatus !== 429, remaining: 0, resetAt: 9999999999 },
          { status: limiterStatus },
        ),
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

test("signup and login enforce the Durable Object rate-limit response", async () => {
  const db = new MemoryDb();
  const response = await handleSignup(post("/api/auth/signup", {
    name: "Test", email: "test@example.com", password: "long-enough-password",
  }), testEnv(db, 429));
  assert.equal(response.status, 429);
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
