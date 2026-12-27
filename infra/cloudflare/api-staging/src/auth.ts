export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface JwtPayload {
  id?: unknown;
  exp?: unknown;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T>(): Promise<T | null>;
}

export interface AuthD1Database {
  prepare(sql: string): D1Statement;
}

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonPart<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value))) as T;
}

/** Verify the HS256 bearer tokens issued by the existing jsonwebtoken auth service. */
export async function verifyBearerToken(
  authorization: string | null,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<string | null> {
  if (!authorization?.startsWith("Bearer ")) return null;
  const token = authorization.slice(7);
  const parts = token.split(".");
  if (parts.length !== 3 || !parts.every(Boolean)) return null;

  try {
    const header = decodeJsonPart<{ alg?: unknown; typ?: unknown }>(parts[0]);
    const payload = decodeJsonPart<JwtPayload>(parts[1]);
    if (header.alg !== "HS256" || typeof payload.id !== "string" || !payload.id.trim()) return null;
    if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return null;

    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const signature = decodeBase64Url(parts[2]);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      signature,
      new TextEncoder().encode(parts[0] + "." + parts[1]),
    );
    return valid ? payload.id : null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(
  db: AuthD1Database,
  authorization: string | null,
  secret: string,
): Promise<AuthUser | null> {
  const userId = await verifyBearerToken(authorization, secret);
  if (!userId) return null;

  const user = await db.prepare(
    "SELECT id,name,email FROM users WHERE id=? LIMIT 1",
  ).bind(userId).first<UserRow>();

  return user ? { id: user.id, name: user.name, email: user.email } : null;
}
