const test = require("node:test");
const assert = require("node:assert/strict");

const registry = require("../dist/capabilities/registry.js");

test("capability registry exposes unique, well-formed IDs and honest statuses", () => {
  const items = registry.listCapabilities();
  const ids = items.map((item) => item.id);

  assert.equal(new Set(ids).size, ids.length);
  assert.equal(items.length, 20);
  for (const item of items) {
    assert.match(item.id, /^IIA-\d{4}$/);
    assert.ok(item.name.trim());
    assert.ok(item.description.trim());
    assert.ok(registry.CAPABILITY_CATEGORIES.includes(item.category));
    if (item.status !== "planned") assert.ok(item.endpoint);
    if (item.status === "planned") assert.equal(item.endpoint, undefined);
  }
});

test("the initial student and business workflow set remains planned until implemented", () => {
  const planned = registry.listCapabilities({ status: "planned" });
  assert.equal(planned.length, 10);
  assert.deepEqual(planned.map((item) => item.id), [
    "IIA-0002", "IIA-0003", "IIA-0004", "IIA-0005", "IIA-0006",
    "IIA-0007", "IIA-0008", "IIA-0009", "IIA-0010", "IIA-0011",
  ]);
  assert.equal(registry.listCapabilities({ status: "implemented" }).length, 10);
});

test("capability summary reports only real registry entries without a fabricated catalogue target", () => {
  const summary = registry.getCapabilitySummary();
  assert.equal(summary.registered, registry.listCapabilities().length);
  assert.equal("target" in summary, false);
  assert.equal("remainingToRegister" in summary, false);
  assert.equal(summary.implemented + summary.verified + summary.planned, summary.registered);
  assert.equal(summary.planned, 10);
  assert.equal(summary.implemented, 10);
});

test("capability filters return only matching entries", () => {
  assert.ok(registry.listCapabilities({ category: "conversation" }).every((item) => item.category === "conversation"));
  assert.ok(registry.listCapabilities({ status: "verified" }).every((item) => item.status === "verified"));
  assert.deepEqual(registry.listCapabilities({ search: "not-a-real-capability" }), []);
});


test("paid capabilities require authentication and an active entitlement", () => {
  const items = registry.listCapabilities();
  for (const item of items.filter((entry) => entry.requiresActiveEntitlement)) {
    assert.equal(item.requiresAuthentication, true, `${item.id} must require authentication`);
  }
  assert.equal(items.find((item) => item.id === "IIA-0001").requiresActiveEntitlement, false);
  assert.ok(items.filter((item) => item.id !== "IIA-0001").every((item) => item.requiresActiveEntitlement));
});


test("the ten implemented app capabilities have registered execution handlers and honest boundaries", () => {
  const implemented = registry.listCapabilities({ status: "implemented" });
  assert.equal(implemented.length, 10);
  for (const item of implemented) {
    assert.ok(item.endpoint, `${item.id} must expose its actual route`);
    assert.ok(item.agentId && item.workflowId && item.verificationPolicy);
  }
  const design = implemented.find((item) => item.id === "IIA-0020");
  assert.match(design.description, /does not claim to deliver a rendered image file/);
  const coding = implemented.find((item) => item.id === "IIA-0019");
  assert.match(coding.description, /not executed or deployed/);
});


test("every capability has exactly one valid product owner and a unique responsibility", () => {
  const items = registry.listCapabilities();
  const validOwners = new Set(["learn", "create", "work", "connect", "platform"]);
  const responsibilities = items.map((item) => item.responsibility.trim().toLowerCase().replace(/\\s+/g, " "));

  assert.ok(items.every((item) => validOwners.has(item.owner)));
  assert.ok(items.every((item) => item.responsibility.trim().length > 0));
  assert.equal(new Set(responsibilities).size, responsibilities.length);
});

test("capability registry can filter by permanent owner", () => {
  const work = registry.listCapabilities({ owner: "work" });
  assert.ok(work.length > 0);
  assert.ok(work.every((item) => item.owner === "work"));
  assert.deepEqual(registry.listCapabilities({ owner: "not-an-owner" }), []);
});
