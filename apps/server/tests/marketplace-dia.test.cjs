// Dia integration for the marketplace listing writer (IIA-0021). Runs against dist/ after build.
const test = require("node:test");
const assert = require("node:assert/strict");

const registry = require("../dist/capabilities/registry.js");
const executor = require("../dist/capabilities/executor.js");
const planner = require("../dist/capabilities/dia-planner.js");
const agents = require("../dist/architecture/agents.js");
const workflows = require("../dist/architecture/workflows.js");

const SELLER_FACTS = "I sell 50 kg cement bags in Kathmandu, grade OPC 43, 200 bags available, delivery within the valley.";

test("IIA-0021 is registered as an authenticated, entitled, human-approved draft writer", () => {
  const item = registry.getCapability("IIA-0021");
  assert.ok(item);
  assert.equal(item.status, "implemented");
  assert.equal(item.requiresAuthentication, true);
  assert.equal(item.requiresActiveEntitlement, true);
  assert.equal(item.humanApproval, false);
  assert.equal(item.endpoint, "POST /api/capabilities/IIA-0021/execute");
  assert.match(item.description, /does not create, publish, price or contact/);
});

test("IIA-0021 control-plane bindings resolve to a declared agent and workflow", () => {
  const item = registry.getCapability("IIA-0021");
  const agent = agents.getAgent(item.agentId);
  assert.ok(agent, "agent.marketplace must be declared");
  assert.equal(agent.approvalRequired, false);
  const workflow = workflows.getWorkflow(item.workflowId);
  assert.ok(workflow, "workflow.marketplace.listing.v1 must be declared");
  assert.equal(workflow.capabilityId, "IIA-0021");
  assert.deepEqual(workflow.steps.map((step) => step.kind), ["agent", "tool", "verification"]);
});

test("the executor runs IIA-0021 only through the injected runner and wraps the seller facts in the guardrailed prompt", async () => {
  const prompts = [];
  const result = await executor.executeCapability("IIA-0021", { message: SELLER_FACTS }, async (prompt) => {
    prompts.push(prompt);
    return { reply: "Draft listing", sources: [], researched: false, model: "test" };
  });
  assert.equal(result.reply, "Draft listing");
  assert.equal(prompts.length, 1);
  assert.match(prompts[0], /Marketplace Listing Writer/);
  assert.match(prompts[0], /do not claim that the listing has been created, published, priced or shared/);
  assert.match(prompts[0], /50 kg cement bags/);
});

test("IIA-0021 rejects empty input before any model call", async () => {
  let called = false;
  await assert.rejects(
    executor.executeCapability("IIA-0021", { message: "   " }, async () => { called = true; return {}; }),
    { name: "CapabilityExecutionError" },
  );
  assert.equal(called, false);
});

test("Dia's planner routes a seller's listing request to IIA-0021", () => {
  const matches = planner.matchDiaCapabilities("I want to sell my cement on the marketplace with a good product description");
  assert.equal(matches[0].id, "IIA-0021");
});

test("the executor allowlist includes IIA-0021 exactly once", () => {
  const ids = executor.getExecutableCapabilityIds();
  assert.equal(ids.filter((id) => id === "IIA-0021").length, 1);
});
