import http from "node:http";
import { timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT || 8081);
const API_KEY = process.env.DIA_MODEL_API_KEY || "";
const UPSTREAM = (process.env.LLAMA_SERVER_URL || "http://llama:8080").replace(/\/$/, "");
const MODEL_ID = process.env.DIA_MODEL_ID || "dia-local";
const UPSTREAM_MODEL = process.env.LLAMA_MODEL_ALIAS || "local-model";
const MAX_BODY_BYTES = 1024 * 1024;
const configuredConcurrency = Number(process.env.MAX_CONCURRENT_REQUESTS || 2);
if (!Number.isInteger(configuredConcurrency) || configuredConcurrency < 1 || configuredConcurrency > 8) {
  throw new Error("MAX_CONCURRENT_REQUESTS must be an integer from 1 to 8.");
}
const MAX_CONCURRENT = configuredConcurrency;
let inFlight = 0;

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error("PORT must be a valid TCP port.");
if (Buffer.byteLength(API_KEY, "utf8") < 32) throw new Error("DIA_MODEL_API_KEY must contain at least 32 bytes.");

function authorized(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(header.slice(7));
  const expected = Buffer.from(API_KEY);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(payload));
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("Request body exceeds 1 MiB."), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("Request body must be valid JSON."), { status: 400 }); }
}

async function proxyChat(req, res) {
  if (!authorized(req)) return sendJson(res, 401, { error: { message: "Unauthorized", type: "authentication_error" } });
  if (inFlight >= MAX_CONCURRENT) return sendJson(res, 503, { error: { message: "Local model is busy. Retry shortly.", type: "overloaded_error" } });
  let body;
  try { body = await readJson(req); }
  catch (error) { return sendJson(res, error.status || 400, { error: { message: error.message, type: "invalid_request_error" } }); }
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return sendJson(res, 400, { error: { message: "messages must be a non-empty array.", type: "invalid_request_error" } });
  }
  if (body.stream !== undefined && typeof body.stream !== "boolean") {
    return sendJson(res, 400, { error: { message: "stream must be a boolean.", type: "invalid_request_error" } });
  }

  inFlight += 1;
  try {
    const upstreamBody = { ...body, model: UPSTREAM_MODEL };
    const upstream = await fetch(`${UPSTREAM}/v1/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(upstreamBody),
      signal: AbortSignal.timeout(120_000),
    });
    if (!upstream.ok || !upstream.body) {
      const detail = await upstream.text().catch(() => "");
      return sendJson(res, upstream.status || 502, {
        error: { message: detail.slice(0, 1000) || "Local inference server returned an error.", type: "local_model_error" },
      });
    }
    const headers = { "content-type": upstream.headers.get("content-type") || "application/json", "cache-control": "no-store", "x-accel-buffering": "no" };
    res.writeHead(upstream.status, headers);
    if (body.stream) {
      const reader = upstream.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!res.write(Buffer.from(value))) await new Promise(resolve => res.once("drain", resolve));
        }
        res.end();
      } finally { reader.releaseLock(); }
    } else {
      const data = await upstream.text();
      res.end(data);
    }
  } catch (error) {
    if (!res.headersSent) sendJson(res, 502, { error: { message: error.name === "TimeoutError" ? "Local inference timed out." : "Local inference server is unavailable.", type: "local_model_error" } });
    else res.destroy();
  } finally {
    inFlight = Math.max(0, inFlight - 1);
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") return sendJson(res, 200, { status: "ok", service: "dia-model-api" });
  if (req.method === "GET" && req.url === "/v1/models") {
    if (!authorized(req)) return sendJson(res, 401, { error: { message: "Unauthorized", type: "authentication_error" } });
    return sendJson(res, 200, { object: "list", data: [{ id: MODEL_ID, object: "model", owned_by: "dia4ai" }] });
  }
  if (req.method === "POST" && req.url === "/v1/chat/completions") return void proxyChat(req, res);
  return sendJson(res, 404, { error: { message: "Not found.", type: "not_found_error" } });
});

server.requestTimeout = 130_000;
server.headersTimeout = 10_000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Dia Model API listening on port ${PORT}; upstream=${UPSTREAM}; concurrency=${MAX_CONCURRENT}`);
});
