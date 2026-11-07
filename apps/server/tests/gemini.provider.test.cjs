const assert = require("node:assert/strict");
const test = require("node:test");
const { GeminiProvider } = require("../dist/ai/providers/gemini.provider.js");

test("GeminiProvider uses the configured model and returns grounded sources", async () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;
  process.env.GEMINI_API_KEY = "test-key";
  process.env.GEMINI_MODEL = "test-model";
  const calls = [];
  global.fetch = async (url) => {
    calls.push(String(url));
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{
          content: { parts: [{ text: "Grounded answer" }] },
          groundingMetadata: {
            groundingChunks: [
              { web: { uri: "https://example.com/source", title: "Example source" } },
              { web: { uri: "https://example.com/source", title: "Duplicate" } },
              { web: { uri: "javascript:alert(1)", title: "Unsafe" } },
            ],
          },
        }],
      }),
    };
  };
  try {
    const result = await new GeminiProvider().generateText({ prompt: "Test prompt" });
    assert.equal(result.text, "Grounded answer");
    assert.equal(result.model, "test-model");
    assert.equal(result.sources.length, 1);
    assert.equal(result.sources[0].url, "https://example.com/source");
    assert.equal(calls.length, 1);
    assert.match(calls[0], /test-model:generateContent$/);
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.GEMINI_MODEL; else process.env.GEMINI_MODEL = originalModel;
  }
});

test("GeminiProvider falls back after a transient model failure", async () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;
  process.env.GEMINI_API_KEY = "test-key";
  process.env.GEMINI_MODEL = "primary-test-model";
  const calls = [];
  global.fetch = async (url) => {
    calls.push(String(url));
    if (calls.length === 1) return { ok: false, status: 503, json: async () => ({ error: { message: "temporary" } }) };
    return {
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: "Fallback answer" }] } }] }),
    };
  };
  try {
    const result = await new GeminiProvider().generateText({ prompt: "Test fallback" });
    assert.equal(result.text, "Fallback answer");
    assert.equal(result.model, "gemini-3.5-flash-lite");
    assert.equal(calls.length, 2);
  } finally {
    global.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.GEMINI_MODEL; else process.env.GEMINI_MODEL = originalModel;
  }
});
