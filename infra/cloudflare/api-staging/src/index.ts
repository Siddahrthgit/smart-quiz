import { getAuthenticatedUser } from "./auth";
import { handleLogin, handleSignup, type AuthRouteEnv } from "./auth-routes";
export { AuthRateLimiter } from "./rate-limiter";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

interface Env {
  DB?: AuthD1Database;
  JWT_SECRET?: string;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && (request.method === "GET" || request.method === "HEAD")) {
      const body = JSON.stringify({
        ok: true,
        service: "dia4ai-api-staging",
        environment: "staging",
      });
      return new Response(request.method === "HEAD" ? null : body, {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    if (url.pathname === "/api/auth/signup" || url.pathname === "/api/auth/login") {
      if (request.method !== "POST") {
        return json({ message: "Method not allowed" }, 405);
      }
      return url.pathname.endsWith("/signup")
        ? handleSignup(request, env)
        : handleLogin(request, env);
    }

    if (url.pathname === "/api/auth/me") {
      if (request.method !== "GET") {
        return json({ message: "Method not allowed" }, 405);
      }
      if (!env.DB || !env.JWT_SECRET) {
        return json({ message: "Authentication service is not configured." }, 503);
      }

      const user = await getAuthenticatedUser(
        env.DB,
        request.headers.get("authorization"),
        env.JWT_SECRET,
      );
      if (!user) return json({ message: "Unauthorized" }, 401);
      return json({ user });
    }

    return json({ message: "Not found" }, 404);
  },
};
