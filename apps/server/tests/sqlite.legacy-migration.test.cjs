const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("SQLite store migrates an adjacent legacy JSON snapshot and reloads without parsing SQLite as JSON", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-migration-"));
  const dataFile = path.join(directory, "store.sqlite");
  const legacyFile = path.join(directory, "store.json");
  const previousDataFile = process.env.DATA_FILE;
  process.env.DATA_FILE = dataFile;

  const legacySnapshot = {
    users: [{ id: "legacy-user", name: "Legacy User", email: "legacy@example.test", password: "hash" }],
    quizzes: [{ id: "quiz_1", title: "Legacy quiz", description: "", questions: [] }],
    attempts: [],
    uploadedDocuments: [],
    spreadsheets: [],
    workspaceMemberships: [],
    projects: [],
    diaConversations: [],
    inventoryItems: [],
  };
  fs.writeFileSync(legacyFile, JSON.stringify(legacySnapshot), "utf8");

  const modulePath = require.resolve("../dist/data/store.js");
  try {
    delete require.cache[modulePath];
    const migrated = require(modulePath);
    assert.equal(migrated.findUserByEmail("legacy@example.test")?.id, "legacy-user");
    assert.ok(fs.existsSync(dataFile));
    assert.ok(fs.existsSync(legacyFile));

    // Requiring the store again must read the SQLite row, not try to JSON-parse
    // the SQLite database file as a legacy snapshot.
    delete require.cache[modulePath];
    const reloaded = require(modulePath);
    assert.equal(reloaded.findUserByEmail("legacy@example.test")?.id, "legacy-user");
    assert.equal(reloaded.users.length, 1);
  } finally {
    delete require.cache[modulePath];
    if (previousDataFile === undefined) delete process.env.DATA_FILE;
    else process.env.DATA_FILE = previousDataFile;
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
