/** Cloudflare entry point: route API requests through the staging service binding. */
import handler from "vinext/server/fetch-handler";

interface Env {
  ASSETS: Fetcher;
  API: Fetcher;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return env.API.fetch(request);
    }

    return handler.fetch(request, env, ctx);
  },
};
