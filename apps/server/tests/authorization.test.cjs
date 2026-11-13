const test = require("node:test");
const assert = require("node:assert/strict");
const {
  hasMinimumRole,
  canManageWorkspace,
  canManageBilling,
  canDeleteWorkspace,
} = require("../dist/architecture/authorization.js");

test("role hierarchy is enforced", () => {
  assert.equal(hasMinimumRole("admin", "member"), true);
  assert.equal(hasMinimumRole("member", "admin"), false);
  assert.equal(hasMinimumRole("owner", "admin"), true);
});

test("billing and workspace management require admin", () => {
  assert.equal(canManageWorkspace("admin"), true);
  assert.equal(canManageWorkspace("member"), false);
  assert.equal(canManageBilling("admin"), true);
  assert.equal(canManageBilling("member"), false);
});

test("workspace deletion is owner-only", () => {
  assert.equal(canDeleteWorkspace("owner"), true);
  assert.equal(canDeleteWorkspace("admin"), false);
});
