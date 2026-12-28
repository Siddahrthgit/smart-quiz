import bcrypt from "bcryptjs";
import type { AuthD1Database } from "./auth";

interface D1AuthStatement {
  bind(...values: unknown[]): D1AuthStatement;
  first<T>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}
interface D1AuthDatabase extends AuthD1Database {
  prepare(sql: string): D1AuthStatement;
  batch(statements: D1AuthStatement[]): Promise<Array<{ success: boolean }>>;
}
interface RateLimiterStub {
  fetch(request: Request): Promise<Response>;
}
interface RateLimiterNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): RateLimiterStub;
}
export interface AuthRouteEnv {
  DB?: D1AuthDatabase;
  JWT_SECRET?: string;
  AUTH_RATE_LIMITER?: RateLimiterNamespace;
}

const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: HEADERS });
}

async function signToken(user: { id: string; name: string; email: string }, secret: string): Promise<string> {
  const encode = (value: unknown) => {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  };
  const header = encode({ alg: "HS256", typ: "JWT" });
  const now = Math.floor(Date.now() / 1000);
  const payload = encode({ id: user.id, name: user.name, email: user.email, iat: now, exp: now + 7 * 24 * 60 * 60 });
  const input = header + "." + payload;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(input));
  let binary = "";
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  return input + "." + btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function rateLimit(request: Request, env: AuthRouteEnv, bucket: "login" | "signup"): Promise<Response | null> {
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip || !env.AUTH_RATE_LIMITER) {
    return json({ message: "Authentication service is not configured." }, 503);
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  let hex = "";
  for (const byte of new Uint8Array(digest)) hex += byte.toString(16).padStart(2, "0");
  let response: Response;
  try {
    const stub = env.AUTH_RATE_LIMITER.get(env.AUTH_RATE_LIMITER.idFromName(hex));
    response = await stub.fetch(new Request("https://rate-limit.internal/consume", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ bucket }),
    }));
  } catch {
    return json({ message: "Authentication service is temporarily unavailable." }, 503);
  }
  if (response.status === 429) {
    return json(
      { message: "Too many authentication attempts. Please wait before trying again." },
      429,
    );
  }
  if (!response.ok) return json({ message: "Authentication service is temporarily unavailable." }, 503);
  return null;
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return null;
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? body as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function publicUser(row: { id: string; name: string; email: string }) {
  return { id: row.id, name: row.name, email: row.email };
}

export async function handleSignup(request: Request, env: AuthRouteEnv): Promise<Response> {
  const limited = await rateLimit(request, env, "signup");
  if (limited) return limited;
  if (!env.DB || !env.JWT_SECRET) return json({ message: "Authentication service is not configured." }, 503);
  const body = await readBody(request);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!name || name.length > 100 || !validEmail(email) || email.length > 254 || password.length < 8 || password.length > 128) {
    return json({
      message: "Provide a name (up to 100 characters), a valid email, and a password between 8 and 128 characters.",
    }, 400);
  }

  let existing: { id: string } | null;
  try {
    existing = await env.DB.prepare("SELECT id FROM users WHERE email=? COLLATE NOCASE LIMIT 1")
      .bind(email).first<{ id: string }>();
  } catch {
    return json({ message: "Authentication service is temporarily unavailable." }, 503);
  }
  if (existing) return json({ message: "An account with this email already exists." }, 409);

  let hash: string;
  try {
    hash = await bcrypt.hash(password, 10);
  } catch {
    return json({ message: "Authentication service is temporarily unavailable." }, 503);
  }
  const user = { id: crypto.randomUUID(), name, email };
  const createdAt = new Date().toISOString();
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)")
        .bind(user.id, user.name, user.email, hash, createdAt),
      env.DB.prepare("INSERT INTO workspaces (id,created_at) VALUES (?,?)")
        .bind(user.id, createdAt),
      env.DB.prepare("INSERT INTO workspace_memberships (id,user_id,workspace_id,role,created_at) VALUES (?,?,?,?,?)")
        .bind(crypto.randomUUID(), user.id, user.id, "owner", createdAt),
    ]);
  } catch (error) {
    // A concurrent signup can win after the pre-check; never expose database details.
    const detail = error instanceof Error ? error.message : "";
    if (/unique constraint|constraint failed/i.test(detail)) {
      return json({ message: "An account with this email already exists." }, 409);
    }
    return json({ message: "Authentication service is temporarily unavailable." }, 503);
  }
  try {
    return json({ token: await signToken(user, env.JWT_SECRET), user: publicUser(user) }, 201);
  } catch {
    return json({ message: "Authentication service is temporarily unavailable." }, 503);
  }
}

export async function handleLogin(request: Request, env: AuthRouteEnv): Promise<Response> {
  const limited = await rateLimit(request, env, "login");
  if (limited) return limited;
  if (!env.DB || !env.JWT_SECRET) return json({ message: "Authentication service is not configured." }, 503);
  const body = await readBody(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || email.length > 254 || !password || password.length > 128) {
    return json({ message: "Provide a valid email and password." }, 400);
  }

  let user: { id: string; name: string; email: string; password: string } | null;
  try {
    user = await env.DB.prepare(
      "SELECT id,name,email,password FROM users WHERE email=? COLLATE NOCASE LIMIT 1",
    ).bind(email).first<{ id: string; name: string; email: string; password: string }>();
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return json({ message: "Invalid credentials" }, 401);
    }
    const publicFields = publicUser(user);
    return json({ token: await signToken(publicFields, env.JWT_SECRET), user: publicFields });
  } catch {
    return json({ message: "Authentication service is temporarily unavailable." }, 503);
  }
}
