const test = require("node:test");
const assert = require("node:assert/strict");
const { matchDiaCapabilities } = require("../dist/capabilities/dia-planner.js");

test("Dia planner ranks relevant implemented capabilities for an engineering QA/QC task", () => {
  const matches = matchDiaCapabilities("Prepare a concrete inspection QA/QC checklist and NCR report");
  assert.ok(matches.length > 0);
  assert.equal(matches[0].id, "IIA-0014");
  assert.equal(matches[0].status, "implemented");
});

test("Dia planner can identify planned capabilities without claiming they are executable", () => {
  const matches = matchDiaCapabilities("Create a timed mock exam with practice questions");
  assert.ok(matches.some((item) => item.id === "IIA-0006" && item.status === "planned"));
});

test("Dia planner returns no fabricated match for unrelated input", () => {
  assert.deepEqual(matchDiaCapabilities("zzqv unrelated phrase"), []);
});

test("Dia planner enforces a small result limit", () => {
  assert.ok(matchDiaCapabilities("research and write a proposal for a software app", 99).length <= 5);
});


test("Dia planner does not match short terms inside unrelated longer words", () => {
  assert.deepEqual(matchDiaCapabilities("Review this application architecture"), []);
});
