import assert from "node:assert/strict";
import { test } from "node:test";
import { handleLogin, handleSignup, type AuthRouteEnv } from "../src/auth-routes";
import { verifyBearerToken } from "../src/auth";

class MemoryDb {
  users = new Map<string, { id: string; name: string; email: string; password: string }>();

  prepare(sql: string) {
    const statement = {
      values: [] as unknown[],
      bind: (...values: unknown[]) => {
        statement.values = values;
        return statement;
      },
      first: async <T>() => {
        if (sql.includes("SELECT id FROM users")) {
          const email = String(statement.values[0]).toLowerCase();
          const found = [...this.users.values()].find((user) => user.email === email);
          return (found ? { id: found.id } : null) as T | null;
        }
        if (sql.includes("SELECT id,name,email,password FROM users")) {
          const email = String(statement.values[0]).toLowerCase();
          return ([...this.users.values()].find((user) => user.email === email) ?? null) as T | null;
        }
        return null;
      },
      run: async () => ({ success: true }),
    };
    return statement;
  }

  async batch(statements: Array<unknown>) {
    const first = statements[0] as { values: unknown[] };
    const [id, name, email, password, createdAt] = first.values as string[];
    this.users.set(email, { id, name, email, password });
    assert.ok(createdAt);
    assert.equal(statements.length, 3);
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
  assert.equal(db.users.size, 0);
});

test("signup creates a bcrypt-backed user and returns a seven-day token", async () => {
  const db = new MemoryDb();
  const response = await handleSignup(post("/api/auth/signup", {
    name: " Test User ", email: "TEST@example.com", password: "long-enough-password",
  }), testEnv(db));
  assert.equal(response.status, 201);
  const body = await response.json() as {
    token: string;
    user: { id: string; name: string; email: string; password?: string };
  };
  assert.equal(body.user.name, "Test User");
  assert.equal(body.user.email, "test@example.com");
  assert.equal(body.user.password, undefined);
  assert.ok(db.users.get("test@example.com")?.password.startsWith("$2"));
  assert.equal(
    await verifyBearerToken("Bearer " + body.token, "auth-route-test-secret"),
    body.user.id,
  );
});

test("login verifies an existing bcrypt hash and returns a bearer token", async () => {
  const db = new MemoryDb();
  const signup = await handleSignup(post("/api/auth/signup", {
    name: "Test User", email: "test@example.com", password: "long-enough-password",
  }), testEnv(db));
  assert.equal(signup.status, 201);
  const login = await handleLogin(post("/api/auth/login", {
    email: "TEST@example.com", password: "long-enough-password",
  }), testEnv(db));
  assert.equal(login.status, 200);
  const body = await login.json() as { token: string; user: { id: string } };
  assert.equal(
    await verifyBearerToken("Bearer " + body.token, "auth-route-test-secret"),
    body.user.id,
  );
});

test("login uses generic invalid credentials response for an unknown email", async () => {
  const db = new MemoryDb();
  const response = await handleLogin(post("/api/auth/login", {
    email: "unknown@example.com", password: "not-a-password",
  }), testEnv(db));
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: "Invalid credentials" });
});

test("signup enforces the Durable Object rate-limit response", async () => {
  const db = new MemoryDb();
  const response = await handleSignup(post("/api/auth/signup", {
    name: "Test", email: "test@example.com", password: "long-enough-password",
  }), testEnv(db, 429));
  assert.equal(response.status, 429);
  assert.equal(db.users.size, 0);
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
