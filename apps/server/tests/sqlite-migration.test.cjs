const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

const script = path.resolve(__dirname, "../scripts/migrate-json-to-sqlite.cjs");

function runMigration(directory) {
  return spawnSync(process.execPath, [script], {
    cwd: directory,
    env: {
      ...process.env,
      DATA_FILE: path.join(directory, "store.json"),
      PAYMENTS_DATA_FILE: path.join(directory, "payments.json"),
      SQLITE_DATA_FILE: path.join(directory, "iia.sqlite"),
    },
    encoding: "utf8",
  });
}

function fixture() {
  const now = "2026-01-01T00:00:00.000Z";
  return {
    store: {
      users: [{ id: "u1", name: "Test", email: "test@example.com", password: "hash", createdAt: now }],
      quizzes: [{ id: "q1", title: "T", description: "D", questions: [], ownerUserId: "u1", sourceDocumentId: "d1", createdAt: now }],
      attempts: [{ id: "a1", userId: "u1", quizId: "q1", score: 1, totalQuestions: 1, percentage: 100, passed: true, createdAt: now }],
      uploadedDocuments: [{ id: "d1", filename: "a.pdf", originalName: "a.pdf", mimeType: "application/pdf", size: 10, url: "/uploads/a.pdf", uploadedAt: now, ownerUserId: "u1" }],
      spreadsheets: [{ id: "s1", name: "Budget", ownerUserId: "u1", workspaceId: "w1", sheets: [], version: 1, createdAt: now, updatedAt: now, deleted: false, versions: [] }],
      workspaceMemberships: [{ id: "m1", userId: "u1", workspaceId: "w1", role: "owner", createdAt: now }],
    },
    payments: {
      orders: [{
        id: "order1", userId: "u1", provider: "khalti", planKey: "iia_unlimited", amount: 120000,
        currency: "NPR", purchaseOrderId: "IIA-order1", pidx: "pidx1", paymentUrl: "https://pay.khalti.com/test",
        transactionId: "txn1", status: "completed", createdAt: now, updatedAt: now,
      }],
      entitlements: [{
        userId: "u1", planKey: "iia_unlimited", startsAt: now,
        expiresAt: "2026-01-31T00:00:00.000Z", sourceOrderId: "order1", updatedAt: now,
      }],
    },
  };
}

test("JSON store and payment ledger migrate together with integrity checks and backups", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-migration-"));
  const data = fixture();
  fs.writeFileSync(path.join(directory, "store.json"), JSON.stringify(data.store));
  fs.writeFileSync(path.join(directory, "payments.json"), JSON.stringify(data.payments));

  const result = runMigration(directory);
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.ok, true);
  assert.equal(output.alreadyMigrated, false);
  assert.deepEqual(output.counts, {
    users: 1,
    quizzes: 1,
    attempts: 1,
    uploadedDocuments: 1,
    spreadsheets: 1,
    workspaceMemberships: 1,
    workspaces: 1,
    paymentOrders: 1,
    entitlements: 1,
  });
  assert.equal(output.integrity, "ok");
  assert.equal(output.foreignKeys, "ok");
  assert.equal(output.schemaVersion, 1);
  assert.ok(fs.existsSync(output.backups.store));
  assert.ok(fs.existsSync(output.backups.payments));
  assert.ok(fs.existsSync(path.join(directory, "iia.sqlite")));

  // Formatting-only rewrites must not make the same logical snapshot look like a new import.
  fs.writeFileSync(path.join(directory, "store.json"), JSON.stringify(data.store, null, 2));
  fs.writeFileSync(path.join(directory, "payments.json"), JSON.stringify(data.payments, null, 2));
  const repeated = runMigration(directory);
  assert.equal(repeated.status, 0, repeated.stderr);
  assert.equal(JSON.parse(repeated.stdout.trim()).alreadyMigrated, true);

  const db = new DatabaseSync(path.join(directory, "iia.sqlite"));
  db.exec("DELETE FROM attempts");
  db.close();
  const tamperedRepeat = runMigration(directory);
  assert.notEqual(tamperedRepeat.status, 0);
  assert.match(tamperedRepeat.stderr, /row count mismatch for attempts/i);

  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
});

test("migration fails closed on duplicate identities without replacing source data", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-invalid-"));
  const data = fixture();
  data.store.users.push({ ...data.store.users[0], id: "u2", email: "TEST@example.com" });
  const source = JSON.stringify(data.store);
  fs.writeFileSync(path.join(directory, "store.json"), source);
  fs.writeFileSync(path.join(directory, "payments.json"), JSON.stringify({ orders: [], entitlements: [] }));

  const result = runMigration(directory);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UNIQUE constraint failed/i);
  assert.equal(fs.readFileSync(path.join(directory, "store.json"), "utf8"), source);
  assert.equal(fs.existsSync(path.join(directory, "iia.sqlite")), false);

  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
});


test("migration supports legacy snapshots without optional collections or a payment file", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-legacy-"));
  const now = "2026-01-01T00:00:00.000Z";
  const store = {
    users: [{ id: "u1", name: "Legacy", email: "legacy@example.com", password: "hash", createdAt: now }],
    quizzes: [],
    attempts: [],
    uploadedDocuments: [],
  };
  fs.writeFileSync(path.join(directory, "store.json"), JSON.stringify(store));
  const result = runMigration(directory);
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.ok, true);
  assert.equal(output.counts.workspaces, 0);
  assert.equal(output.counts.paymentOrders, 0);
  assert.equal(output.backups.payments, null);

  fs.writeFileSync(path.join(directory, "payments.json"), JSON.stringify({ orders: [], entitlements: [] }, null, 2));
  const repeated = runMigration(directory);
  assert.equal(repeated.status, 0, repeated.stderr);
  assert.equal(JSON.parse(repeated.stdout.trim()).alreadyMigrated, true);

  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
});


test("migration default paths resolve beside the default DATA_FILE", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-default-paths-"));
  const dataDirectory = path.join(directory, "data");
  fs.mkdirSync(dataDirectory, { recursive: true });
  const now = "2026-01-01T00:00:00.000Z";
  const store = { users: [{ id: "u1", name: "Default", email: "default@example.com", password: "hash", createdAt: now }], quizzes: [], attempts: [], uploadedDocuments: [] };
  fs.writeFileSync(path.join(dataDirectory, "store.json"), JSON.stringify(store));
  fs.writeFileSync(path.join(dataDirectory, "payments.json"), JSON.stringify({ orders: [], entitlements: [] }));

  const env = { ...process.env };
  delete env.DATA_FILE;
  delete env.PAYMENTS_DATA_FILE;
  delete env.SQLITE_DATA_FILE;
  const result = spawnSync(process.execPath, [script], { cwd: directory, env, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout.trim());
  assert.equal(output.sqliteFile, path.join(dataDirectory, "iia.sqlite"));
  assert.ok(fs.existsSync(path.join(dataDirectory, "iia.sqlite")));

  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
});
