const test = require("node:test");
const assert = require("node:assert/strict");

test("control-plane bindings are explicit for the executable capability", () => {
  const registry = require("../dist/capabilities/registry.js");
  const agents = require("../dist/architecture/agents.js");
  const tools = require("../dist/architecture/tools.js");
  const workflows = require("../dist/architecture/workflows.js");

  const capability = registry.listCapabilities({ status: "implemented" }).find((item) => item.id === "IIA-0001");
  assert.ok(capability);
  assert.equal(capability.agentId, "agent.dia");
  assert.equal(capability.workflowId, "workflow.dia.conversation.v1");
  assert.equal(capability.verificationPolicy, "non_empty_text");
  assert.ok(agents.getAgent(capability.agentId));
  assert.ok(workflows.getWorkflow(capability.workflowId));
  assert.ok(tools.getTool("tool.gemini.text"));
});

test("workflow steps reference declared agent and tool", () => {
  const workflows = require("../dist/architecture/workflows.js");
  const workflow = workflows.getWorkflowForCapability("IIA-0001");
  assert.ok(workflow);
  assert.deepEqual(workflow.steps.map((step) => step.kind), ["agent", "tool", "verification"]);
});
