const test = require("node:test");
const assert = require("node:assert/strict");
const { transitionJob, canTransitionJob } = require("../dist/architecture/job-state-machine.js");

test("allows normal job lifecycle", () => {
  assert.equal(transitionJob("created", "queued"), "queued");
  assert.equal(transitionJob("queued", "running"), "running");
  assert.equal(transitionJob("running", "completed"), "completed");
});

test("allows retry after transient failure", () => {
  assert.equal(canTransitionJob("running", "retrying"), true);
  assert.equal(transitionJob("retrying", "running"), "running");
  assert.equal(transitionJob("failed", "retrying"), "retrying");
});

test("rejects invalid lifecycle transitions", () => {
  assert.equal(canTransitionJob("completed", "running"), false);
  assert.throws(() => transitionJob("completed", "running"), /Invalid job transition/);
});

test("supports approval gate", () => {
  assert.equal(transitionJob("running", "waiting_approval"), "waiting_approval");
  assert.equal(transitionJob("waiting_approval", "completed"), "completed");
});
