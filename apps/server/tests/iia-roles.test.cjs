const test = require("node:test");
const assert = require("node:assert/strict");
const {
  assignIiaRoles,
  canRolePerform,
  IIA_ROLES,
  isIiaTaskType,
  requiresHumanApproval,
} = require("../dist/agents/role-registry.js");

test("registers the permanent IIA and agent-development roles", () => {
  assert.equal(IIA_ROLES.length, 10);
  assert.equal(new Set(IIA_ROLES.map((role) => role.id)).size, 10);
});

test("routes CI failures to DevOps, audit, QA and release roles", () => {
  const plan = assignIiaRoles("ci");
  assert.deepEqual(plan.roles.map((role) => role.id), ["devops-engineer", "system-auditor", "qa-engineer", "release-manager"]);
  assert.equal(plan.coordinator, "dia-chief-intelligence");
  assert.equal(plan.executionMode, "assignment_plan_only");
});

test("rejects unsupported task categories", () => {
  assert.equal(isIiaTaskType("database"), true);
  assert.equal(isIiaTaskType("agent-research"), true);
  assert.equal(isIiaTaskType("shell"), false);
  assert.equal(isIiaTaskType(undefined), false);
});

test("privileged operations are not granted to autonomous roles", () => {
  for (const role of IIA_ROLES) {
    for (const permission of ["merge", "production_deploy", "database_migration", "manage_secrets"]) {
      assert.equal(role.permissions.includes(permission), false);
    }
  }
  assert.equal(canRolePerform("devops-engineer", "edit_branch"), true);
  assert.equal(canRolePerform("qa-engineer", "edit_branch"), false);
  assert.equal(requiresHumanApproval("production_deploy"), true);
  assert.equal(requiresHumanApproval("manage_secrets"), true);
});

test("assignment plan explicitly declares planning-only behavior", () => {
  assert.match(assignIiaRoles("deployment").note, /does not execute tools/);
});

test("agent research is assigned to researcher, architect and independent QA", () => {
  const plan = assignIiaRoles("agent-research");
  assert.deepEqual(plan.roles.map((role) => role.id), ["agent-researcher", "agent-architect", "qa-engineer"]);
  assert.equal(canRolePerform("agent-researcher", "edit_branch"), false);
  assert.equal(canRolePerform("agent-architect", "production_deploy"), false);
});
