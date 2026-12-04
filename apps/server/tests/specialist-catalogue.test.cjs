const test = require("node:test");
const assert = require("node:assert/strict");

const catalogue = require("../dist/agents/specialist-catalogue.js");

test("specialist catalogue has unique IDs and slugs with complete contracts", () => {
  const agents = catalogue.listSpecialistAgents();
  const ids = agents.map((agent) => agent.id);
  const slugs = agents.map((agent) => agent.slug);

  assert.ok(agents.length >= 30);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(slugs).size, slugs.length);

  for (const agent of agents) {
    assert.match(agent.id, /^agent\.[a-z0-9-]+$/);
    assert.match(agent.slug, /^[a-z0-9-]+$/);
    assert.ok(agent.name.trim());
    assert.ok(agent.mission.trim());
    assert.ok(catalogue.SPECIALIST_AGENT_CATEGORIES.includes(agent.category));
    assert.ok(agent.inputModes.length > 0);
    assert.ok(agent.outputModes.length > 0);
    if (agent.requiresActiveEntitlement) assert.equal(agent.requiresAuthentication, true);
    if (agent.status === "planned") {
      assert.deepEqual(agent.capabilityIds, []);
      assert.deepEqual(agent.allowedToolIds, []);
    } else {
      assert.ok(agent.capabilityIds.length > 0);
    }
  }
});

test("only existing Dia, book and civil-engineering capabilities are marked implemented", () => {
  const implemented = catalogue.listSpecialistAgents({ status: "implemented" });
  assert.deepEqual(implemented.map((agent) => agent.id).sort(), [
    "agent.book",
    "agent.dia",
    "agent.engineering",
  ]);
  assert.equal(catalogue.listSpecialistAgents({ status: "verified" }).length, 0);
});

test("drawing, writing, marketing, coding and graphic design have dedicated agents", () => {
  for (const category of ["drawing", "writing", "marketing", "coding", "graphic-design"]) {
    assert.ok(catalogue.listSpecialistAgents({ category }).length > 0, `Missing category: ${category}`);
  }
  assert.ok(catalogue.listSpecialistAgents({ search: "CAD" }).some((agent) => agent.id === "agent.cad-drawing"));
  assert.ok(catalogue.listSpecialistAgents({ search: "social media" }).some((agent) => agent.id === "agent.social-media"));
  assert.ok(catalogue.listSpecialistAgents({ search: "graphic designer" }).some((agent) => agent.id === "agent.graphic-designer"));
});

test("filters and summary reflect the actual catalogue without claiming planned agents are available", () => {
  const summary = catalogue.getSpecialistAgentSummary();
  const agents = catalogue.listSpecialistAgents();
  assert.equal(summary.registered, agents.length);
  assert.equal(summary.implemented + summary.verified + summary.planned, summary.registered);
  assert.equal(summary.implemented, 3);
  assert.equal(summary.verified, 0);
  assert.equal(summary.planned, summary.registered - 3);
  assert.ok(summary.categories.includes("drawing"));
  assert.deepEqual(catalogue.listSpecialistAgents({ search: "not-a-real-agent" }), []);
});

test("returned agent definitions do not expose mutable registry arrays", () => {
  const agent = catalogue.getSpecialistAgent("agent.dia");
  assert.ok(agent);
  agent.inputModes.push("mutated");
  assert.equal(catalogue.getSpecialistAgent("agent.dia").inputModes.includes("mutated"), false);
  assert.equal(catalogue.getSpecialistAgent("agent.does-not-exist"), undefined);
});
