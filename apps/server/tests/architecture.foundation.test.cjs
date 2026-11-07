const assert = require("node:assert/strict");
const test = require("node:test");
const { chunkDocumentPages } = require("../dist/knowledge/chunking.js");
const { retrieveKnowledge } = require("../dist/knowledge/retrieval.js");
const { registerTool, listTools } = require("../dist/ai/agent/registry.js");
const { executeTool } = require("../dist/ai/agent/runner.js");

test("knowledge foundation chunks by page and retrieves bounded relevant content", () => {
  const chunks = chunkDocumentPages("doc-1", [
    { page: 1, text: "Concrete mix design and water cement ratio." },
    { page: 2, text: "Pile foundation QA and load testing." },
  ], 40, 5);
  assert.ok(chunks.length >= 2);
  const results = retrieveKnowledge(chunks, "pile foundation QA", 3);
  assert.equal(results[0].page, 2);
});

test("agent foundation validates confirmation and executes only registered typed tools", async () => {
  registerTool({
    id: "test.echo",
    description: "Test-only deterministic tool.",
    risk: "read",
    requiresConfirmation: false,
    timeoutMs: 1000,
    maxRetries: 0,
    input: (value) => {
      if (!value || typeof value !== "object" || typeof value.text !== "string") throw new Error("text is required");
      return { text: value.text };
    },
    execute: async (input) => ({ echoed: input.text }),
  });
  assert.ok(listTools().some((tool) => tool.id === "test.echo"));
  const result = await executeTool("test.echo", { text: "ok" }, { userId: "u1", requestId: "r1", confirmed: false });
  assert.deepEqual(result, { echoed: "ok" });
  await assert.rejects(
    () => executeTool("missing.tool", {}, { userId: "u1", requestId: "r1", confirmed: false }),
    (error) => error && error.status === 404,
  );
});
