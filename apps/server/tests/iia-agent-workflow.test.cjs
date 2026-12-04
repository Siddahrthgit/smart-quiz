const test = require("node:test");
const assert = require("node:assert/strict");
const {
  buildIndependentQaPrompt,
  buildRolePrompt,
} = require("../dist/agents/role-workflow.js");

test("specialist prompts enforce the no-tool and no-deployment boundary", () => {
  const prompt = buildRolePrompt(
    "devops-engineer",
    "ci",
    "Investigate failed CI",
    "CI log excerpt",
    [],
  );
  assert.match(prompt, /cannot execute shell commands/);
  assert.match(prompt, /cannot.*merge.*deploy/i);
  assert.match(prompt, /evidence versus assumptions/);
});

test("specialist prompt identifies the selected role and task", () => {
  const prompt = buildRolePrompt(
    "system-auditor",
    "audit",
    "Audit API authorization",
    "",
    ["Prior finding: endpoint missing auth"],
  );
  assert.match(prompt, /System Auditor/);
  assert.match(prompt, /Audit API authorization/);
  assert.match(prompt, /Prior finding: endpoint missing auth/);
});

test("independent QA prompt rejects unsupported claims of executed tests", () => {
  const prompt = buildIndependentQaPrompt("Fix CI", ["All tests passed"]);
  assert.match(prompt, /did not produce the specialist reports/);
  assert.match(prompt, /Do not assume any code was changed or any tests were run/);
  assert.match(prompt, /not proof of correctness or production readiness/);
});

test("agent research prompt requires evidence, feasibility, quality and cost analysis", () => {
  const prompt = buildRolePrompt(
    "agent-researcher",
    "agent-research",
    "Discover and design useful drawing agents",
    "User research notes",
    [],
  );
  assert.match(prompt, /AI Agent Researcher/);
  assert.match(prompt, /evidence-backed problem/);
  assert.match(prompt, /quality benchmark/);
  assert.match(prompt, /operating-cost drivers/);
  assert.match(prompt, /Separate sourced facts from hypotheses/);
});
