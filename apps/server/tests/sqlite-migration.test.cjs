const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

test("JSON to SQLite migration preserves all collections and creates a valid database", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-migration-"));
  const json = path.join(dir, "store.json");
  const sqlite = path.join(dir, "iia.sqlite");
  const snapshot = {
    users: [{ id: "u1", name: "Test", email: "test@example.com", password: "hash", createdAt: "2026-01-01T00:00:00Z" }],
    quizzes: [{ id: "q1", title: "T", description: "D", questions: [], ownerUserId: "u1", sourceDocumentId: "d1", createdAt: "2026-01-01T00:00:00Z" }],
    attempts: [],
    uploadedDocuments: [{ id: "d1", filename: "a.pdf", originalName: "a.pdf", mimeType: "application/pdf", size: 10, url: "/uploads/a.pdf", uploadedAt: "2026-01-01T00:00:00Z", ownerUserId: "u1" }],
    spreadsheets: [],
    workspaceMemberships: [{ id: "m1", userId: "u1", workspaceId: "u1", role: "owner", createdAt: "2026-01-01T00:00:00Z" }]
  };
  fs.writeFileSync(json, JSON.stringify(snapshot));
  const result = spawnSync(process.execPath, [path.resolve(__dirname, "../scripts/migrate-json-to-sqlite.cjs")], {
    cwd: dir,
    env: { ...process.env, DATA_FILE: json, SQLITE_DATA_FILE: sqlite },
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.ok, true);
  assert.deepEqual(output.counts, {
    users: 1,
    quizzes: 1,
    attempts: 0,
    uploadedDocuments: 1,
    spreadsheets: 0,
    workspaceMemberships: 1
  });
  assert.equal(output.integrity, "ok");
  assert.ok(fs.existsSync(output.backup));
  assert.ok(fs.existsSync(sqlite));
});
