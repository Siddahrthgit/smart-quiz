const test = require("node:test");
const assert = require("node:assert/strict");
const { CapabilityExecutionError, executeCapability, getExecutableCapabilityIds, validateCapabilityInput } = require("../dist/capabilities/executor.js");

test("executor exposes only explicitly allowlisted registered handlers", async () => {
  assert.deepEqual(getExecutableCapabilityIds(), ["IIA-0001", "IIA-0012", "IIA-0013", "IIA-0014", "IIA-0015"]);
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


test("book specification fields are preserved and bounded", () => {
  const input = validateCapabilityInput({
    message: "  Create a practical site manual  ",
    bookSpec: {
      title: "  Civil Site Manual  ",
      audience: "Site engineers",
      language: "English",
      chapterCount: 8,
      style: "Practical",
      requirements: "Include field checklists",
      maxWords: 1800,
    },
  });
  assert.deepEqual(input, {
    message: "Create a practical site manual",
    bookSpec: {
      title: "Civil Site Manual",
      audience: "Site engineers",
      language: "English",
      chapterCount: 8,
      style: "Practical",
      requirements: "Include field checklists",
      maxWords: 1800,
    },
  });
  assert.throws(() => validateCapabilityInput({ message: "book", bookSpec: { chapterCount: 9 } }), CapabilityExecutionError);
  assert.throws(() => validateCapabilityInput({ message: "book", bookSpec: { title: "x".repeat(201) } }), CapabilityExecutionError);
});

test("book executor sends the validated specification as a readable prompt", async () => {
  let prompt = "";
  await executeCapability("IIA-0012", {
    message: "Create a book",
    bookSpec: { title: "Civil Site Manual", chapterCount: 8, maxWords: 1800 },
  }, async (value) => {
    prompt = value;
    return { reply: "manuscript", sources: [], researched: false, model: "test-model" };
  });
  assert.match(prompt, /Title: Civil Site Manual/);
  assert.match(prompt, /Chapter count: 8/);
  assert.match(prompt, /Maximum manuscript words: 1800/);
  assert.ok(prompt.includes("\nAudience:"));
  assert.equal(prompt.includes("\\nAudience:"), false);
});
