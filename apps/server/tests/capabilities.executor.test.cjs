const test = require("node:test");
const assert = require("node:assert/strict");

const {
  CapabilityExecutionError,
  executeCapability,
  getExecutableCapabilityIds,
  validateCapabilityInput,
} = require("../dist/capabilities/executor.js");

test("executor only exposes registered allowlisted handlers", async () => {
  assert.deepEqual(getExecutableCapabilityIds(), ["IIA-0001"]);
  await assert.rejects(executeCapability("IIA-9999", { message: "hello" }), {
    name: "CapabilityExecutionError",
    message: "Unknown or unavailable capability.",
  });
});

test("capability input is validated and normalized", () => {
  assert.deepEqual(validateCapabilityInput({ message: "  hello Dia  " }), { message: "hello Dia" });
  assert.throws(() => validateCapabilityInput(null), CapabilityExecutionError);
  assert.throws(() => validateCapabilityInput({ message: " " }), /non-empty message/);
  assert.throws(() => validateCapabilityInput({ message: "x".repeat(8001) }), { status: 413 });
});

test("IIA-0001 dispatches through the injected runner without external network access", async () => {
  const calls = [];
  const fakeRunner = async (message) => {
    calls.push(message);
    return { reply: "test reply", sources: [], researched: false, model: "test-double" };
  };
  const result = await executeCapability("IIA-0001", { message: "  hello  " }, fakeRunner);
  assert.deepEqual(calls, ["hello"]);
  assert.equal(result.reply, "test reply");
  assert.equal(result.model, "test-double");
});
