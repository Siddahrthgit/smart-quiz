const test = require("node:test");
const assert = require("node:assert/strict");
const registry = require("../dist/capabilities/registry.js");

test("capability registry reports only registered, real platform endpoints", () => {
  const summary = registry.getCapabilitySummary();
  assert.equal(summary.target, 1000);
  assert.equal(summary.registered, 14);
  assert.equal(summary.verified, 3);
  assert.equal(summary.implemented, 1);
  assert.equal(summary.planned, 10);

  for (const id of ["IIA-0012", "IIA-0013", "IIA-0014"]) {
    const capability = registry.listCapabilities().find((item) => item.id === id);
    assert.ok(capability, `missing capability ${id}`);
    assert.equal(capability.status, "verified");
    assert.ok(capability.endpoint);
    assert.equal(capability.requiresAuthentication, true);
  }
});

test("planned capabilities are never exposed as active endpoints", () => {
  for (const capability of registry.listCapabilities({ status: "planned" })) {
    assert.equal(capability.endpoint, undefined);
  }
});
