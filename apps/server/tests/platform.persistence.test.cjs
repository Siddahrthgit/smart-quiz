const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("projects and Dia conversations persist and remain user-owned", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-platform-test-"));
  const previous = process.env.DATA_FILE;
  process.env.DATA_FILE = path.join(directory, "store.json");
  const modulePath = require.resolve("../dist/data/store.js");
  delete require.cache[modulePath];
  const store = require(modulePath);
  const user = store.createUser({ name: "Workspace Owner", email: "owner@example.test", password: "hashed" });
  const other = store.createUser({ name: "Other User", email: "other@example.test", password: "hashed" });

  const project = store.createProject({ ownerUserId: user.id, workspaceId: user.id, space: "business", name: "Operations", description: "Shared workspace project" });
  assert.ok(project);
  assert.equal(store.getProjectForUser(project.id, user.id).name, "Operations");
  assert.equal(store.getProjectForUser(project.id, other.id), undefined);
  assert.equal(store.createProject({ ownerUserId: other.id, workspaceId: user.id, space: "learn", name: "Unauthorized" }), undefined);

  const conversation = store.createDiaConversation({ ownerUserId: user.id, workspaceId: user.id, space: "business", projectId: project.id });
  assert.ok(conversation);
  const appended = store.appendDiaMessages(conversation.id, user.id, [{
    id: "message-1", role: "user", content: "Review this workflow", createdAt: new Date().toISOString()
  }]);
  assert.equal(appended.messages.length, 1);
  assert.equal(store.getDiaConversationForUser(conversation.id, other.id), undefined);

  delete require.cache[modulePath];
  const reloaded = require(modulePath);
  assert.equal(reloaded.getProjectForUser(project.id, user.id).name, "Operations");
  assert.equal(reloaded.getDiaConversationForUser(conversation.id, user.id).messages[0].content, "Review this workflow");
  assert.equal(reloaded.deleteDiaConversationForUser(conversation.id, other.id), false);
  assert.equal(reloaded.deleteDiaConversationForUser(conversation.id, user.id), true);

  delete require.cache[modulePath];
  if (previous === undefined) delete process.env.DATA_FILE; else process.env.DATA_FILE = previous;
  fs.rmSync(directory, { recursive: true, force: true });
  t.after(() => {
    delete require.cache[modulePath];
    if (previous === undefined) delete process.env.DATA_FILE; else process.env.DATA_FILE = previous;
    fs.rmSync(directory, { recursive: true, force: true });
  });
});
