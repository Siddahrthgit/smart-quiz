const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("workspace membership roles enforce shared project and Dia access", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-workspace-rbac-"));
  const previous = process.env.DATA_FILE;
  process.env.DATA_FILE = path.join(directory, "store.json");
  const modulePath = require.resolve("../dist/data/store.js");
  delete require.cache[modulePath];

  try {
    const store = require(modulePath);
    const owner = store.createUser({ name: "Owner", email: "owner@workspace.test", password: "hash" });
    const editor = store.createUser({ name: "Editor", email: "editor@workspace.test", password: "hash" });
    const viewer = store.createUser({ name: "Viewer", email: "viewer@workspace.test", password: "hash" });
    const outsider = store.createUser({ name: "Outsider", email: "outsider@workspace.test", password: "hash" });

    assert.ok(store.addWorkspaceMember(owner.id, owner.id, editor.email, "editor").membership);
    assert.ok(store.addWorkspaceMember(owner.id, owner.id, viewer.email, "viewer").membership);
    assert.equal(store.addWorkspaceMember(outsider.id, owner.id, outsider.email, "editor").error, "forbidden");

    const project = store.createProject({ ownerUserId: owner.id, workspaceId: owner.id, space: "workplace", name: "Team plan" });
    assert.equal(store.getProjectForUser(project.id, editor.id).id, project.id);
    assert.equal(store.getProjectForUser(project.id, viewer.id).id, project.id);
    assert.equal(store.getProjectForUser(project.id, outsider.id), undefined);
    assert.equal(store.updateProjectForUser(project.id, viewer.id, { name: "Unauthorized edit" }), undefined);
    assert.equal(store.updateProjectForUser(project.id, editor.id, { name: "Editor update" }).name, "Editor update");

    const conversation = store.createDiaConversation({ ownerUserId: owner.id, workspaceId: owner.id, space: "workplace", projectId: project.id });
    assert.equal(store.getDiaConversationForUser(conversation.id, viewer.id), undefined);
    assert.equal(store.getDiaConversationForUser(conversation.id, editor.id), undefined);
    assert.equal(store.appendDiaMessages(conversation.id, editor.id, [{ id: "bad", role: "user", content: "No", createdAt: new Date().toISOString() }]), undefined);
    assert.equal(store.appendDiaMessages(conversation.id, owner.id, [{ id: "good", role: "user", content: "Yes", createdAt: new Date().toISOString() }]).messages.length, 1);

    assert.equal(store.removeWorkspaceMember(owner.id, owner.id, editor.id), "removed");
    assert.equal(store.getProjectForUser(project.id, editor.id), undefined);
    assert.equal(store.removeWorkspaceMember(owner.id, owner.id, owner.id), "owner_protected");
  } finally {
    delete require.cache[modulePath];
    if (previous === undefined) delete process.env.DATA_FILE;
    else process.env.DATA_FILE = previous;
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
