import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";

const API_KEY = "test-only-secret-with-more-than-32-bytes";
let upstream;
let child;
let apiPort;
let upstreamPort;

async function freePort() {
  const server = http.createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function waitForHealth(url, processRef) {
  const until = Date.now() + 8000;
  while (Date.now() < until) {
    if (processRef.exitCode !== null) throw new Error(`API process exited with code ${processRef.exitCode}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error("API did not become healthy before timeout.");
}

before(async () => {
  upstreamPort = await freePort();
  apiPort = await freePort();
  upstream = http.createServer(async (req, res) => {
    if (req.url !== "/v1/chat/completions") {
      res.writeHead(404).end();
      return;
    }
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = JSON.parse(raw);
    if (body.stream) {
      res.writeHead(200, { "content-type": "text/event-stream" });
      res.end('data: {"choices":[{"delta":{"content":"ok"}}]}\\n\\ndata: [DONE]\\n\\n');
      return;
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ model: body.model, choices: [{ message: { role: "assistant", content: "ok" } }] }));
  });
  upstream.listen(upstreamPort, "127.0.0.1");
  await once(upstream, "listening");
  child = spawn(process.execPath, ["server.mjs"], {
    cwd: new URL(".", import.meta.url),
    env: {
      ...process.env,
      PORT: String(apiPort),
      DIA_MODEL_API_KEY: API_KEY,
      LLAMA_SERVER_URL: `http://127.0.0.1:${upstreamPort}`,
      LLAMA_MODEL_ALIAS: "test-model",
      MAX_CONCURRENT_REQUESTS: "1",
    },
    stdio: "ignore",
  });
  await waitForHealth(`http://127.0.0.1:${apiPort}/health`, child);
});

after(async () => {
  if (child && child.exitCode === null) child.kill("SIGTERM");
  if (upstream?.listening) await new Promise(resolve => upstream.close(resolve));
});

test("health is public and does not expose model internals", async () => {
  const response = await fetch(`http://127.0.0.1:${apiPort}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok", service: "dia-model-api" });
});

test("model listing requires bearer authentication", async () => {
  const denied = await fetch(`http://127.0.0.1:${apiPort}/v1/models`);
  assert.equal(denied.status, 401);
  const allowed = await fetch(`http://127.0.0.1:${apiPort}/v1/models`, {
    headers: { authorization: `Bearer ${API_KEY}` },
  });
  assert.equal(allowed.status, 200);
  assert.equal((await allowed.json()).data[0].id, "dia-local");
});

test("chat proxy overwrites caller model with configured local model", async () => {
  const response = await fetch(`http://127.0.0.1:${apiPort}/v1/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: "untrusted-model", messages: [{ role: "user", content: "hello" }] }),
  });
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.model, "test-model");
  assert.equal(payload.choices[0].message.content, "ok");
});

test("streaming responses are forwarded", async () => {
  const response = await fetch(`http://127.0.0.1:${apiPort}/v1/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ stream: true, messages: [{ role: "user", content: "hello" }] }),
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/event-stream/);
  assert.match(await response.text(), /\[DONE\]/);
});

test("invalid chat payload is rejected", async () => {
  const response = await fetch(`http://127.0.0.1:${apiPort}/v1/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ messages: [] }),
  });
  assert.equal(response.status, 400);
});
