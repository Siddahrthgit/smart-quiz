const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

test("SQLite runtime preserves store data and uses relational persistence", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-runtime-"));
  const dataFile = path.join(dir, "store.json");
  const paymentsFile = path.join(dir, "payments.json");
  const sqliteFile = path.join(dir, "iia.sqlite");

  fs.writeFileSync(dataFile, JSON.stringify({
    users: [{ id: "u1", name: "User One", email: "u1@example.com", password: "hash" }],
    quizzes: [{ id: "q1", title: "Test", description: "Test", questions: [], ownerUserId: "u1" }],
    attempts: [],
    uploadedDocuments: [],
    spreadsheets: [],
    workspaceMemberships: [{ id: "m1", userId: "u1", workspaceId: "w1", role: "owner", createdAt: new Date().toISOString() }]
  }));
  fs.writeFileSync(paymentsFile, JSON.stringify({ orders: [], entitlements: [] }));

  const migration = spawnSync(process.execPath, ["scripts/migrate-json-to-sqlite.cjs"], {
    cwd: path.resolve(__dirname, ".."),
    env: { ...process.env, DATA_FILE: dataFile, PAYMENTS_DATA_FILE: paymentsFile, SQLITE_DATA_FILE: sqliteFile },
    encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr);
  assert.equal(fs.existsSync(sqliteFile), true);

  process.env.IIA_DATA_BACKEND = "sqlite";
  process.env.DATA_FILE = dataFile;
  process.env.PAYMENTS_DATA_FILE = paymentsFile;
  process.env.SQLITE_DATA_FILE = sqliteFile;

  const store = require("../dist/data/store.js");
  assert.equal(store.findUserByEmail("U1@EXAMPLE.COM").id, "u1");
  assert.equal(store.getQuizById("q1").ownerUserId, "u1");
  store.createQuiz({
    title: "Persisted",
    description: "SQLite",
    questions: [],
    ownerUserId: "u1",
    sourceDocumentId: "",
  });

  const check = spawnSync(process.execPath, ["-e", `
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(process.env.SQLITE_DATA_FILE, { readOnly: true });
    console.log(JSON.stringify({
      users: db.prepare("SELECT COUNT(*) n FROM users").get().n,
      quizzes: db.prepare("SELECT COUNT(*) n FROM quizzes").get().n,
      integrity: db.prepare("PRAGMA integrity_check").get().integrity_check
    }));
    db.close();
  `], { env: process.env, encoding: "utf8" });
  assert.equal(check.status, 0, check.stderr);
  const result = JSON.parse(check.stdout.trim());
  assert.equal(result.users, 1);
  assert.equal(result.quizzes, 2);
  assert.equal(result.integrity, "ok");
});
