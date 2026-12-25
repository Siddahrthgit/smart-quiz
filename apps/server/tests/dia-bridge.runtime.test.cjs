const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

test("Dia Bridge migration and SQLite case repository enforce owner-scoped reads", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dia-bridge-sqlite-"));
  const dataFile = path.join(dir, "store.json");
  const paymentsFile = path.join(dir, "payments.json");
  const sqliteFile = path.join(dir, "iia.sqlite");
  fs.writeFileSync(dataFile, JSON.stringify({
    users: [{ id: "u1", name: "User One", email: "u1@example.com", password: "hash" }],
    quizzes: [], attempts: [], uploadedDocuments: [], spreadsheets: [],
    workspaceMemberships: [],
  }));
  fs.writeFileSync(paymentsFile, JSON.stringify({ orders: [], entitlements: [] }));

  const env = { ...process.env, DATA_FILE: dataFile, PAYMENTS_DATA_FILE: paymentsFile, SQLITE_DATA_FILE: sqliteFile };
  const scripts = [
    "migrate-json-to-sqlite.cjs",
    "migrate-sqlite-v2.cjs",
    "migrate-sqlite-v3.cjs",
    "migrate-sqlite-v4.cjs",
    "migrate-sqlite-v5.cjs",
    "migrate-sqlite-v6.cjs",
  ];
  for (const script of scripts) {
    const result = spawnSync(process.execPath, ["scripts/" + script], {
      cwd: path.resolve(__dirname, ".."),
      env,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, script + ": " + result.stderr);
  }

  const db = new DatabaseSync(sqliteFile);
  assert.equal(db.prepare("PRAGMA user_version").get().user_version, 6);
  assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='dia_bridge_cases'").get().name, "dia_bridge_cases");
  db.close();

  process.env.SQLITE_DATA_FILE = sqliteFile;
  process.env.DATA_FILE = dataFile;
  const bridge = require("../dist/data/dia-bridge.runtime.js");
  const created = bridge.createDiaBridgeCase({
    userId: "u1",
    category: "support_request",
    subject: "Cannot access my project",
    message: "My project page is not loading.",
    agentPlan: [{ id: "customer-support" }],
  });
  assert.ok(created.id);
  assert.equal(created.user_id, "u1");
  assert.deepEqual(created.agentPlan, [{ id: "customer-support" }]);
  assert.equal(created.status, "received");

  const updated = bridge.updateDiaBridgeAnalysis({
    caseId: created.id,
    userId: "u1",
    summary: "Project page load failure.",
    responseDraft: "Thanks. We have recorded your report for review.",
    priority: "high",
    escalationReason: "Requires technical investigation.",
  });
  assert.equal(updated.status, "waiting_team");
  assert.equal(updated.priority, "high");
  assert.equal(bridge.getDiaBridgeCase(created.id, "another-user"), undefined);
  assert.equal(bridge.listDiaBridgeCases("another-user").length, 0);
  assert.equal(bridge.listDiaBridgeCases("u1").length, 1);
  assert.equal(bridge.listAllDiaBridgeCases().length, 1);

  const detail = bridge.getDiaBridgeCase(created.id, "u1");
  assert.equal(detail.events.length, 2);
  assert.deepEqual(detail.events.map((event) => event.eventType), ["case_received", "agent_review_completed"]);

  const integrity = new DatabaseSync(sqliteFile, { readOnly: true });
  assert.equal(integrity.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
  integrity.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
