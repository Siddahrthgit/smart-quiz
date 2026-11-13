#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { createHash, randomUUID } = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

// The database contains password hashes, payment records and private document metadata.
process.umask(0o077);

const root = process.cwd();
const jsonFile = path.resolve(process.env.DATA_FILE || path.join(root, "data", "store.json"));
const paymentsFile = path.resolve(process.env.PAYMENTS_DATA_FILE || path.join(path.dirname(jsonFile), "payments.json"));
const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(path.dirname(jsonFile), "iia.sqlite"));
const SCHEMA_VERSION = 1;

function fail(message) {
  throw new Error(message);
}

function readSnapshot(file, fallback, required, optional = []) {
  if (!fs.existsSync(file)) {
    if (fallback === undefined) fail("required source file not found: " + file);
    return { value: fallback, raw: JSON.stringify(fallback), exists: false };
  }
  const raw = fs.readFileSync(file, "utf8");
  let value;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    fail("cannot parse " + file + ": " + (error instanceof Error ? error.message : "invalid JSON"));
  }
  for (const key of required) {
    if (!Array.isArray(value[key])) fail("source field " + key + " is not an array in " + file);
  }
  for (const key of optional) {
    if (value[key] !== undefined && !Array.isArray(value[key])) fail("source field " + key + " is not an array in " + file);
    if (value[key] === undefined) value[key] = [];
  }
  return { value, raw, exists: true };
}

function canonicalJson(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map((key) => JSON.stringify(key) + ":" + canonicalJson(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function verifyExistingDatabase(file, sourceHashes, expectedCounts) {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((row) => row.name);
    if (!tables.includes("migration_metadata")) fail("SQLite target exists but is not an IIA migration database; refusing to overwrite it.");
    const metadata = db.prepare("SELECT schema_version, store_sha256, payments_sha256 FROM migration_metadata WHERE id = 1").get();
    if (!metadata || metadata.schema_version !== SCHEMA_VERSION ||
        metadata.store_sha256 !== sourceHashes.store || metadata.payments_sha256 !== sourceHashes.payments) {
      fail("SQLite target already exists with a different source snapshot or schema version; preserve it and plan a separate versioned migration.");
    }
    const userVersion = db.prepare("PRAGMA user_version").get().user_version;
    const integrity = db.prepare("PRAGMA integrity_check").get().integrity_check;
    const foreignKeyErrors = db.prepare("PRAGMA foreign_key_check").all();
    if (userVersion !== SCHEMA_VERSION || integrity !== "ok" || foreignKeyErrors.length) fail("Existing SQLite target failed schema or integrity verification.");
    const tableNames = {
      users: "users", quizzes: "quizzes", attempts: "attempts", uploadedDocuments: "uploaded_documents",
      spreadsheets: "spreadsheets", workspaceMemberships: "workspace_memberships", workspaces: "workspaces",
      paymentOrders: "payment_orders", entitlements: "user_entitlements",
    };
    const counts = {};
    for (const [key, table] of Object.entries(tableNames)) {
      counts[key] = db.prepare("SELECT COUNT(*) AS n FROM " + table).get().n;
      if (counts[key] !== expectedCounts[key]) fail("Existing SQLite target row count mismatch for " + key + ".");
    }
    return { ok: true, alreadyMigrated: true, sqliteFile: file, counts, integrity, foreignKeys: "ok" };
  } finally {
    db.close();
  }
}

function main() {
  const storeSource = readSnapshot(jsonFile, undefined,
    ["users", "quizzes", "attempts", "uploadedDocuments"],
    ["spreadsheets", "workspaceMemberships"]);
  const paymentsSource = readSnapshot(paymentsFile, { orders: [], entitlements: [] },
    ["orders", "entitlements"]);
  const store = storeSource.value;
  const payments = paymentsSource.value;
  const sourceHashes = {
    store: sha256(canonicalJson(store)),
    payments: sha256(canonicalJson(payments)),
  };
  const workspaceIds = new Set([
    ...store.workspaceMemberships.map((item) => item.workspaceId),
    ...store.spreadsheets.map((item) => item.workspaceId),
  ]);
  for (const workspaceId of workspaceIds) {
    if (typeof workspaceId !== "string" || !workspaceId.trim()) fail("workspace records must have a non-empty workspaceId");
  }
  const expectedCounts = {
    users: store.users.length,
    quizzes: store.quizzes.length,
    attempts: store.attempts.length,
    uploadedDocuments: store.uploadedDocuments.length,
    spreadsheets: store.spreadsheets.length,
    workspaceMemberships: store.workspaceMemberships.length,
    workspaces: workspaceIds.size,
    paymentOrders: payments.orders.length,
    entitlements: payments.entitlements.length,
  };

  if (fs.existsSync(sqliteFile)) {
    console.log(JSON.stringify(verifyExistingDatabase(sqliteFile, sourceHashes, expectedCounts)));
    return;
  }

  fs.mkdirSync(path.dirname(sqliteFile), { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const storeBackup = jsonFile + ".pre-sqlite-" + stamp + ".bak";
  const paymentsBackup = paymentsSource.exists ? paymentsFile + ".pre-sqlite-" + stamp + ".bak" : null;
  fs.copyFileSync(jsonFile, storeBackup);
  fs.chmodSync(storeBackup, 0o600);
  if (paymentsBackup) {
    fs.copyFileSync(paymentsFile, paymentsBackup);
    fs.chmodSync(paymentsBackup, 0o600);
  }
  const backedUpStore = JSON.parse(fs.readFileSync(storeBackup, "utf8"));
  for (const key of ["spreadsheets", "workspaceMemberships"]) {
    if (backedUpStore[key] === undefined) backedUpStore[key] = [];
  }
  if (sha256(canonicalJson(backedUpStore)) !== sourceHashes.store) fail("store.json changed while it was being backed up; stop IIA and retry in a maintenance window.");
  if (paymentsBackup && sha256(canonicalJson(JSON.parse(fs.readFileSync(paymentsBackup, "utf8")))) !== sourceHashes.payments) fail("payments.json changed while it was being backed up; stop IIA and retry in a maintenance window.");

  const temporaryFile = sqliteFile + ".tmp-" + process.pid + "-" + randomUUID();
  let db;
  try {
    db = new DatabaseSync(temporaryFile);
    fs.chmodSync(temporaryFile, 0o600);
    db.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
    db.exec("BEGIN IMMEDIATE");
    db.exec(`
      CREATE TABLE migration_metadata (
        id INTEGER PRIMARY KEY CHECK(id = 1),
        schema_version INTEGER NOT NULL,
        store_sha256 TEXT NOT NULL,
        payments_sha256 TEXT NOT NULL,
        migrated_at TEXT NOT NULL
      );

      CREATE TABLE users (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL COLLATE NOCASE UNIQUE,
        password TEXT NOT NULL,
        created_at TEXT
      );

      CREATE TABLE uploaded_documents (
        id TEXT PRIMARY KEY NOT NULL,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        url TEXT NOT NULL,
        uploaded_at TEXT NOT NULL,
        extracted_text TEXT,
        pages_json TEXT,
        owner_user_id TEXT,
        FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE TABLE quizzes (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        questions_json TEXT NOT NULL,
        owner_user_id TEXT,
        source_document_id TEXT,
        created_at TEXT,
        FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(source_document_id) REFERENCES uploaded_documents(id) ON DELETE SET NULL
      );

      CREATE TABLE attempts (
        id TEXT PRIMARY KEY NOT NULL,
        user_id TEXT NOT NULL,
        quiz_id TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        percentage INTEGER NOT NULL,
        passed INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
      );

      CREATE TABLE workspaces (
        id TEXT PRIMARY KEY NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE workspace_memberships (
        id TEXT PRIMARY KEY NOT NULL,
        user_id TEXT NOT NULL,
        workspace_id TEXT NOT NULL,
        role TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(user_id, workspace_id),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
      );

      CREATE TABLE spreadsheets (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        owner_user_id TEXT NOT NULL,
        workspace_id TEXT NOT NULL,
        sheets_json TEXT NOT NULL,
        version INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted INTEGER NOT NULL,
        versions_json TEXT NOT NULL,
        FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
      );

      CREATE TABLE payment_orders (
        id TEXT PRIMARY KEY NOT NULL,
        user_id TEXT NOT NULL,
        provider TEXT NOT NULL CHECK(provider = 'khalti'),
        plan_key TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK(amount > 0),
        currency TEXT NOT NULL,
        purchase_order_id TEXT NOT NULL UNIQUE,
        pidx TEXT UNIQUE,
        payment_url TEXT,
        transaction_id TEXT,
        status TEXT NOT NULL CHECK(status IN ('creating','pending','completed','failed','verification_failed')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT
      );

      CREATE TABLE user_entitlements (
        user_id TEXT NOT NULL,
        plan_key TEXT NOT NULL,
        starts_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        source_order_id TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY(user_id, plan_key),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT,
        FOREIGN KEY(source_order_id) REFERENCES payment_orders(id) ON DELETE RESTRICT
      );
    `);

    const insertUser = db.prepare("INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)");
    const insertDocument = db.prepare("INSERT INTO uploaded_documents (id,filename,original_name,mime_type,size,url,uploaded_at,extracted_text,pages_json,owner_user_id) VALUES (?,?,?,?,?,?,?,?,?,?)");
    const insertQuiz = db.prepare("INSERT INTO quizzes (id,title,description,questions_json,owner_user_id,source_document_id,created_at) VALUES (?,?,?,?,?,?,?)");
    const insertAttempt = db.prepare("INSERT INTO attempts (id,user_id,quiz_id,score,total_questions,percentage,passed,created_at) VALUES (?,?,?,?,?,?,?,?)");
    const insertWorkspace = db.prepare("INSERT INTO workspaces (id,created_at) VALUES (?,?)");
    const insertMembership = db.prepare("INSERT INTO workspace_memberships (id,user_id,workspace_id,role,created_at) VALUES (?,?,?,?,?)");
    const insertSpreadsheet = db.prepare("INSERT INTO spreadsheets (id,name,owner_user_id,workspace_id,sheets_json,version,created_at,updated_at,deleted,versions_json) VALUES (?,?,?,?,?,?,?,?,?,?)");
    const insertOrder = db.prepare("INSERT INTO payment_orders (id,user_id,provider,plan_key,amount,currency,purchase_order_id,pidx,payment_url,transaction_id,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)");
    const insertEntitlement = db.prepare("INSERT INTO user_entitlements (user_id,plan_key,starts_at,expires_at,source_order_id,updated_at) VALUES (?,?,?,?,?,?)");

    for (const user of store.users) insertUser.run(user.id, user.name, user.email, user.password, user.createdAt ?? null);
    for (const doc of store.uploadedDocuments) {
      insertDocument.run(doc.id, doc.filename, doc.originalName, doc.mimeType, doc.size, doc.url,
        doc.uploadedAt, doc.extractedText ?? null, doc.pages ? JSON.stringify(doc.pages) : null, doc.ownerUserId ?? null);
    }
    for (const quiz of store.quizzes) {
      insertQuiz.run(quiz.id, quiz.title, quiz.description, JSON.stringify(quiz.questions ?? []),
        quiz.ownerUserId ?? null, quiz.sourceDocumentId ?? null, quiz.createdAt ?? null);
    }
    for (const attempt of store.attempts) {
      insertAttempt.run(attempt.id, attempt.userId, attempt.quizId, attempt.score, attempt.totalQuestions,
        attempt.percentage, attempt.passed ? 1 : 0, attempt.createdAt);
    }

    const workspaceDates = new Map();
    for (const membership of store.workspaceMemberships) {
      const current = workspaceDates.get(membership.workspaceId);
      if (!current || (membership.createdAt && membership.createdAt < current)) workspaceDates.set(membership.workspaceId, membership.createdAt || current || new Date().toISOString());
    }
    for (const spreadsheet of store.spreadsheets) {
      if (!workspaceDates.has(spreadsheet.workspaceId)) workspaceDates.set(spreadsheet.workspaceId, spreadsheet.createdAt || new Date().toISOString());
    }
    for (const [workspaceId, createdAt] of workspaceDates) insertWorkspace.run(workspaceId, createdAt);
    for (const membership of store.workspaceMemberships) {
      insertMembership.run(membership.id, membership.userId, membership.workspaceId, membership.role, membership.createdAt);
    }
    for (const spreadsheet of store.spreadsheets) {
      insertSpreadsheet.run(spreadsheet.id, spreadsheet.name, spreadsheet.ownerUserId, spreadsheet.workspaceId,
        JSON.stringify(spreadsheet.sheets ?? []), spreadsheet.version, spreadsheet.createdAt, spreadsheet.updatedAt,
        spreadsheet.deleted ? 1 : 0, JSON.stringify(spreadsheet.versions ?? []));
    }
    for (const order of payments.orders) {
      insertOrder.run(order.id, order.userId, order.provider, order.planKey, order.amount, order.currency,
        order.purchaseOrderId, order.pidx ?? null, order.paymentUrl ?? null, order.transactionId ?? null,
        order.status, order.createdAt, order.updatedAt);
    }
    for (const entitlement of payments.entitlements) {
      insertEntitlement.run(entitlement.userId, entitlement.planKey, entitlement.startsAt, entitlement.expiresAt,
        entitlement.sourceOrderId, entitlement.updatedAt);
    }

    db.prepare("INSERT INTO migration_metadata (id,schema_version,store_sha256,payments_sha256,migrated_at) VALUES (1,?,?,?,?)")
      .run(SCHEMA_VERSION, sourceHashes.store, sourceHashes.payments, new Date().toISOString());
    db.exec("PRAGMA user_version = " + SCHEMA_VERSION);
    db.exec("COMMIT");

    const integrity = db.prepare("PRAGMA integrity_check").get().integrity_check;
    const foreignKeyErrors = db.prepare("PRAGMA foreign_key_check").all();
    if (integrity !== "ok" || foreignKeyErrors.length) fail("New SQLite database failed integrity verification.");
    const count = (table) => db.prepare("SELECT COUNT(*) AS n FROM " + table).get().n;
    const counts = {
      users: count("users"),
      quizzes: count("quizzes"),
      attempts: count("attempts"),
      uploadedDocuments: count("uploaded_documents"),
      spreadsheets: count("spreadsheets"),
      workspaceMemberships: count("workspace_memberships"),
      workspaces: count("workspaces"),
      paymentOrders: count("payment_orders"),
      entitlements: count("user_entitlements"),
    };
    for (const [key, value] of Object.entries(expectedCounts)) {
      if (counts[key] !== value) fail("integrity count mismatch for " + key + ": expected " + value + ", got " + counts[key]);
    }

    db.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    db.close();
    db = undefined;
    fs.renameSync(temporaryFile, sqliteFile);
    fs.chmodSync(sqliteFile, 0o600);
    console.log(JSON.stringify({
      ok: true,
      alreadyMigrated: false,
      sqliteFile,
      backups: { store: storeBackup, payments: paymentsBackup },
      counts,
      integrity,
      foreignKeys: "ok",
      schemaVersion: SCHEMA_VERSION,
    }));
  } catch (error) {
    if (db) {
      try { db.exec("ROLLBACK"); } catch {}
      try { db.close(); } catch {}
    }
    for (const suffix of ["", "-wal", "-shm"]) fs.rmSync(temporaryFile + suffix, { force: true });
    throw error;
  }
}

try {
  main();
} catch (error) {
  console.error("Migration failed: " + (error instanceof Error ? error.message : "unknown error"));
  process.exitCode = 1;
}
