const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("spreadsheet records persist and remain scoped to the owning user and workspace", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-spreadsheet-test-"));
  const previousDataFile = process.env.DATA_FILE;
  process.env.DATA_FILE = path.join(directory, "store.json");

  const storePath = require.resolve("../dist/data/store.js");
  delete require.cache[storePath];
  try {
    let store = require(storePath);

    const owner = store.createUser({
      name: "Owner User",
      email: "owner@example.test",
      password: "hashed-password",
    });

    const other = store.createUser({
      name: "Other User",
      email: "other@example.test",
      password: "hashed-password",
    });
    const editor = store.createUser({ name: "Editor", email: "editor@example.test", password: "hashed-password" });
    const viewer = store.createUser({ name: "Viewer", email: "viewer@example.test", password: "hashed-password" });

    store.ensureWorkspaceMembership(other.id, other.id, "owner");
    store.addWorkspaceMember(owner.id, owner.id, editor.email, "editor");
    store.addWorkspaceMember(owner.id, owner.id, viewer.email, "viewer");

    const created = store.createSpreadsheet({
      name: "Finance Workbook",
      ownerUserId: owner.id,
      workspaceId: owner.id,
      sheets: [
        { id: "sheet-1", name: "Sheet1", rows: [["Item", "Value"], ["Cost", "120"]] },
      ],
    });

    // Reload the module from the same DATA_FILE to prove the record was written
    // to durable storage rather than only retained in the original module state.
    delete require.cache[storePath];
    store = require(storePath);

    assert.equal(store.getSpreadsheetByIdForUser(created.id, owner.id)?.name, "Finance Workbook");
    assert.equal(store.getSpreadsheetByIdForUser(created.id, other.id), undefined);
    assert.equal(store.getSpreadsheetByIdForUser(created.id, editor.id)?.name, "Finance Workbook");
    assert.equal(store.getSpreadsheetByIdForUser(created.id, viewer.id)?.name, "Finance Workbook");
    assert.equal(store.getWorkspaceMembership(editor.id, owner.id)?.role, "editor");
    assert.equal(store.userCanWriteWorkspace(editor.id, owner.id), true);
    assert.equal(store.listSpreadsheetsForUser(viewer.id, owner.id).length, 1);
    assert.equal(store.updateSpreadsheetRecord(created.id, viewer.id, { name: "Viewer edit" }), undefined);
    assert.equal(store.renameSpreadsheet(created.id, viewer.id, "Viewer rename"), undefined);
    assert.equal(store.deleteSpreadsheet(created.id, viewer.id), false);
    assert.equal(store.deleteSpreadsheet(created.id, editor.id), false);
    assert.ok(store.renameSpreadsheet(created.id, editor.id, "Editor rename"));
    assert.ok(store.restoreSpreadsheetVersion(created.id, editor.id, created.versions[0].id));
    assert.equal(store.duplicateSpreadsheet(created.id, editor.id)?.ownerUserId, editor.id);
    assert.ok(store.listWorkspacesForUser(viewer.id).some((workspace) => workspace.id === owner.id));
    assert.equal(store.userHasWorkspaceAccess(owner.id, owner.id), true);
    assert.equal(store.userHasWorkspaceAccess(owner.id, other.id), false);
    assert.deepEqual(
      store.getSpreadsheetByIdForUser(created.id, owner.id)?.sheets[0].rows,
      [["Item", "Value"], ["Cost", "120"]],
    );
    assert.equal(store.deleteSpreadsheet(created.id, owner.id), true);
  } finally {
    delete require.cache[storePath];
    if (previousDataFile === undefined) delete process.env.DATA_FILE;
    else process.env.DATA_FILE = previousDataFile;
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
