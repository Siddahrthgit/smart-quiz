const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

export default {
  async fetch(request: Request): Promise<Response> {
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

    return new Response(JSON.stringify({ message: "Not found" }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  },
};
