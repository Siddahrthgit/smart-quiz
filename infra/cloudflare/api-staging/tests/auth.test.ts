import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../src/index";

const SECRET = "worker-auth-test-secret";
const NOW = Math.floor(Date.now() / 1000);

function base64Url(value: string): string {
  return btoa(value).replace(/=/g, "").replace(/\\+/g, "-").replace(/\\//g, "_");
}

async function makeToken(
  payload: Record<string, unknown> = { id: "user-123", exp: NOW + 60 },
  secret = SECRET,
  algorithm = "HS256",
): Promise<string> {
  const header = base64Url(JSON.stringify({ alg: algorithm, typ: "JWT" }));
  const body = base64Url(JSON.stringify(payload));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(header + "." + body),
  );
  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, "")
    .replace(/\\+/g, "-")
    .replace(/\\//g, "_");
  return header + "." + body + "." + encodedSignature;
}

function database(row: Record<string, unknown> | null) {
  return {
    prepare(sql: string) {
      assert.match(sql, /SELECT id,name,email FROM users WHERE id=\\? LIMIT 1/);
      return {
        bind(id: unknown) {
          assert.equal(id, "user-123");
          return { first: async <T>() => row as T | null };
        },
      };
    },
  };
}

test("health endpoint remains available without bindings", async () => {
  const response = await worker.fetch(new Request("https://staging.example/api/health"), {});
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    service: "dia4ai-api-staging",
    environment: "staging",
  });
});

test("auth route reports missing D1 or secret as not configured", async () => {
  const response = await worker.fetch(new Request("https://staging.example/api/auth/me"), {});
  assert.equal(response.status, 503);
});

test("auth route rejects requests without a bearer token", async () => {
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me"),
    { DB: database(null), JWT_SECRET: SECRET },
  );
  assert.equal(response.status, 401);
});

test("auth route returns only the public user fields for a valid token", async () => {
  const token = await makeToken();
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me", {
      headers: { authorization: "Bearer " + token },
    }),
    {
      DB: database({
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        password_hash: "must-not-leak",
      }),
      JWT_SECRET: SECRET,
    },
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    user: { id: "user-123", name: "Test User", email: "test@example.com" },
  });
});

test("auth route rejects a validly signed token for a missing user", async () => {
  const token = await makeToken();
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me", {
      headers: { authorization: "Bearer " + token },
    }),
    { DB: database(null), JWT_SECRET: SECRET },
  );
  assert.equal(response.status, 401);
});

test("auth route rejects expired tokens", async () => {
  const token = await makeToken({ id: "user-123", exp: NOW - 1 });
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me", {
      headers: { authorization: "Bearer " + token },
    }),
    { DB: database(null), JWT_SECRET: SECRET },
  );
  assert.equal(response.status, 401);
});

test("auth route rejects invalid signatures", async () => {
  const token = await makeToken({ id: "user-123", exp: NOW + 60 }, "different-secret");
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me", {
      headers: { authorization: "Bearer " + token },
    }),
    { DB: database(null), JWT_SECRET: SECRET },
  );
  assert.equal(response.status, 401);
});

test("auth route rejects unsupported JWT algorithms", async () => {
  const token = await makeToken({ id: "user-123", exp: NOW + 60 }, SECRET, "none");
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me", {
      headers: { authorization: "Bearer " + token },
    }),
    { DB: database(null), JWT_SECRET: SECRET },
  );
  assert.equal(response.status, 401);
});

test("auth route rejects non-GET methods", async () => {
  const response = await worker.fetch(
    new Request("https://staging.example/api/auth/me", { method: "POST" }),
    { DB: database(null), JWT_SECRET: SECRET },
  );
  assert.equal(response.status, 405);
});
