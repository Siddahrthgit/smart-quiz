const test = require("node:test");
const assert = require("node:assert/strict");

const registry = require("../dist/capabilities/registry.js");

test("capability registry exposes unique, well-formed IDs and honest statuses", () => {
  const items = registry.listCapabilities();
  const ids = items.map((item) => item.id);

  assert.equal(new Set(ids).size, ids.length);
  assert.ok(items.length > 0);
  for (const item of items) {
    assert.match(item.id, /^IIA-\d{4}$/);
    assert.ok(item.name.trim());
    assert.ok(item.description.trim());
    assert.ok(registry.CAPABILITY_CATEGORIES.includes(item.category));
    if (item.status !== "planned") assert.ok(item.endpoint);
  }
});

test("capability summary distinguishes registered capabilities from the 1,000 target", () => {
  const summary = registry.getCapabilitySummary();
  assert.equal(summary.target, 1000);
  assert.equal(summary.registered, registry.listCapabilities().length);
  assert.equal(summary.remainingToRegister, summary.target - summary.registered);
  assert.equal(summary.implemented + summary.verified + summary.planned, summary.registered);
});

test("capability filters return only matching entries", () => {
  assert.ok(registry.listCapabilities({ category: "conversation" }).every((item) => item.category === "conversation"));
  assert.ok(registry.listCapabilities({ status: "verified" }).every((item) => item.status === "verified"));
  assert.deepEqual(registry.listCapabilities({ search: "not-a-real-capability" }), []);
});
