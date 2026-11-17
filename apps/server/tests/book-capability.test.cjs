const test = require("node:test");
const assert = require("node:assert/strict");

test("book builder is executable and explicitly bound to its control plane", () => {
  const registry = require("../dist/capabilities/registry.js");
  const agents = require("../dist/architecture/agents.js");
  const tools = require("../dist/architecture/tools.js");
  const workflows = require("../dist/architecture/workflows.js");

  const capability = registry.listCapabilities({ status: "implemented" }).find((item) => item.id === "IIA-0012");
  assert.ok(capability);
  assert.equal(capability.requiresAuthentication, true);
  assert.equal(capability.requiresActiveEntitlement, true);
  assert.equal(capability.humanApproval, true);
  assert.equal(capability.agentId, "agent.book");
  assert.equal(capability.workflowId, "workflow.book.production.v1");
  assert.equal(capability.verificationPolicy, "non_empty_text");
  assert.ok(agents.getAgent(capability.agentId));
  assert.ok(tools.getTool("tool.gemini.book"));
  assert.ok(workflows.getWorkflow(capability.workflowId));
});

test("book workflow is bounded", () => {
  const workflows = require("../dist/architecture/workflows.js");
  const workflow = workflows.getWorkflowForCapability("IIA-0012");
  assert.ok(workflow);
  assert.deepEqual(workflow.steps.map((step) => step.kind), ["agent", "tool", "verification"]);
  assert.ok(workflow.maxDurationMs <= 120000);
});
