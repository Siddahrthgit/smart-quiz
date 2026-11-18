const test = require("node:test");
const assert = require("node:assert/strict");
const { CapabilityExecutionError, executeCapability, getExecutableCapabilityIds, validateCapabilityInput } = require("../dist/capabilities/executor.js");

test("executor exposes only explicitly allowlisted registered handlers", async () => {
  assert.deepEqual(getExecutableCapabilityIds(), ["IIA-0001", "IIA-0012"]);
  await assert.rejects(executeCapability("IIA-9999", { message: "hello" }), { name: "CapabilityExecutionError", message: "Unknown or unavailable capability." });
  await assert.rejects(executeCapability("IIA-0002", { message: "hello" }), { name: "CapabilityExecutionError", message: "Unknown or unavailable capability." });
});

test("capability input is validated and normalized", () => {
  assert.deepEqual(validateCapabilityInput({ message: "  hello Dia  " }), { message: "hello Dia" });
  assert.throws(() => validateCapabilityInput(null), CapabilityExecutionError);
  assert.throws(() => validateCapabilityInput({ message: " " }), CapabilityExecutionError);
  assert.throws(() => validateCapabilityInput({ message: "x".repeat(8001) }), (error) => error.status === 413);
});

test("executor delegates only through the injected allowlisted runner", async () => {
  const calls = [];
  const result = await executeCapability("IIA-0001", { message: "hello" }, async (message) => {
    calls.push(message);
    return { reply: "hello back", sources: [], researched: false, model: "test-model" };
  });
  assert.deepEqual(calls, ["hello"]);
  assert.equal(result.reply, "hello back");
});
