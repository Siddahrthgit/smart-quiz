const test = require("node:test");
const assert = require("node:assert/strict");
const servicePath = require.resolve("../dist/services/gemini.service.js");
function jsonResponse(status, body) { return { ok: status >= 200 && status < 300, status, async json() { return body; } }; }

test("shared Gemini client falls back after transient model failure", async (t) => {
  const previousFetch = global.fetch;
  t.after(() => { global.fetch = previousFetch; });
  const attempted = [];
  global.fetch = async (url) => {
    attempted.push(String(url));
    if (attempted.length === 1) return jsonResponse(503, { error: { message: "busy" } });
    return jsonResponse(200, { candidates: [{ content: { parts: [{ text: "ok" }] } }] });
  };
  const { generateGeminiContent } = require(servicePath);
  const result = await generateGeminiContent({ apiKey: "test-key", primaryModel: "primary", fallbackModels: ["fallback"], requestBody: {}, timeoutMs: 1000 });
  assert.equal(result.model, "fallback");
  assert.equal(result.payload.candidates[0].content.parts[0].text, "ok");
  assert.equal(attempted.length, 2);
  assert.match(attempted[0], /models\/primary:generateContent/);
  assert.match(attempted[1], /models\/fallback:generateContent/);
});

test("shared Gemini client does not retry invalid credentials", async (t) => {
  const previousFetch = global.fetch;
  t.after(() => { global.fetch = previousFetch; });
  let calls = 0;
  global.fetch = async () => { calls += 1; return jsonResponse(403, { error: { message: "invalid key" } }); };
  const { generateGeminiContent, GeminiProviderError } = require(servicePath);
  await assert.rejects(generateGeminiContent({ apiKey: "test-key", primaryModel: "primary", fallbackModels: ["fallback"], requestBody: {}, timeoutMs: 1000 }),
    (error) => error instanceof GeminiProviderError && error.status === 403);
  assert.equal(calls, 1);
});

test("shared Gemini client reports quota exhaustion after bounded attempts", async (t) => {
  const previousFetch = global.fetch;
  t.after(() => { global.fetch = previousFetch; });
  let calls = 0;
  global.fetch = async () => { calls += 1; return jsonResponse(429, { error: { message: "quota exceeded" } }); };
  const { generateGeminiContent, GeminiProviderError } = require(servicePath);
  await assert.rejects(generateGeminiContent({ apiKey: "test-key", primaryModel: "primary", fallbackModels: ["fallback"], requestBody: {}, timeoutMs: 1000 }),
    (error) => error instanceof GeminiProviderError && error.status === 429);
  assert.equal(calls, 2);
});

test("grounding source extraction keeps unique valid HTTPS sources", () => {
  const { extractGeminiSources } = require(servicePath);
  const sources = extractGeminiSources({ candidates: [{ groundingMetadata: { groundingChunks: [
    { web: { uri: "https://example.com/a", title: "A" } },
    { web: { uri: "https://example.com/a", title: "Duplicate" } },
    { web: { uri: "javascript:alert(1)", title: "Bad" } },
    { web: { uri: "https://example.com/b" } },
  ] } }] });
  assert.deepEqual(sources, [
    { url: "https://example.com/a", title: "A" },
    { url: "https://example.com/b", title: "https://example.com/b" },
  ]);
});
