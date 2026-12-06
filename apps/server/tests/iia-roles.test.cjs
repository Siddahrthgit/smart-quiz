const test = require("node:test");
const assert = require("node:assert/strict");
const {
  assignIiaRoles,
  canRolePerform,
  IIA_ROLES,
  isIiaTaskType,
  requiresHumanApproval,
} = require("../dist/agents/role-registry.js");

test("registers the eight permanent IIA engineering roles", () => {
  assert.equal(IIA_ROLES.length, 8);
  assert.equal(new Set(IIA_ROLES.map((role) => role.id)).size, 8);
});

test("routes CI failures to DevOps, audit, QA and release roles", () => {
  const plan = assignIiaRoles("ci");
  assert.deepEqual(plan.roles.map((role) => role.id), ["devops-engineer", "system-auditor", "qa-engineer", "release-manager"]);
  assert.equal(plan.coordinator, "dia-chief-intelligence");
  assert.equal(plan.executionMode, "assignment_plan_only");
});

test("rejects unsupported task categories", () => {
  assert.equal(isIiaTaskType("database"), true);
  assert.equal(isIiaTaskType("shell"), false);
  assert.equal(isIiaTaskType(undefined), false);
});

test("privileged operations are not granted to autonomous roles", () => {
  for (const role of IIA_ROLES) {
    for (const permission of ["merge", "production_deploy", "database_migration", "manage_secrets"]) {
      assert.equal(role.permissions.includes(permission), false);
    }
  }
  for (const role of IIA_ROLES) {
    for (const permission of ["edit_branch", "run_tests", "create_pull_request"]) {
      assert.equal(canRolePerform(role.id, permission), false, `${role.id} must not advertise unavailable ${permission}`);
    }
  }
  assert.equal(requiresHumanApproval("production_deploy"), true);
  assert.equal(requiresHumanApproval("manage_secrets"), true);
});

test("assignment plan explicitly declares planning-only behavior", () => {
  assert.match(assignIiaRoles("deployment").note, /does not execute tools/);
});
