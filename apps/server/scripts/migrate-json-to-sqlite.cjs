#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const root = process.cwd();
const jsonFile = path.resolve(process.env.DATA_FILE || path.join(root, "data", "store.json"));
const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(root, "data", "iia.sqlite"));

function fail(message) {
  console.error(`Migration failed: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(jsonFile)) fail(`JSON store not found at ${jsonFile}`);
if (fs.existsSync(sqliteFile) && fs.statSync(sqliteFile).size > 0) {
  fail(`SQLite target already exists at ${sqliteFile}; remove it only after taking an explicit backup and verifying this migration is safe to rerun.`);
}

let snapshot;
try {
  snapshot = JSON.parse(fs.readFileSync(jsonFile, "utf8"));
} catch (error) {
  fail(`cannot parse JSON store: ${error instanceof Error ? error.message : "invalid JSON"}`);
}

for (const key of ["users", "quizzes", "attempts", "uploadedDocuments", "spreadsheets", "workspaceMemberships"]) {
  if (!Array.isArray(snapshot[key])) fail(`store field ${key} is not an array`);
}

fs.mkdirSync(path.dirname(sqliteFile), { recursive: true });
const backup = `${jsonFile}.pre-sqlite-${new Date().toISOString().replace(/[:.]/g, "-")}.bak`;
fs.copyFileSync(jsonFile, backup);

const db = new DatabaseSync(sqliteFile);
db.exec(`
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT
);

CREATE TABLE quizzes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  questions_json TEXT NOT NULL,
  owner_user_id TEXT,
  source_document_id TEXT,
  created_at TEXT,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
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

CREATE TABLE uploaded_documents (
  id TEXT PRIMARY KEY,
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

CREATE TABLE spreadsheets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner_user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  sheets_json TEXT NOT NULL,
  version INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted INTEGER NOT NULL,
  versions_json TEXT NOT NULL,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE workspace_memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, workspace_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
`);

const insertUser = db.prepare("INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)");
const insertQuiz = db.prepare("INSERT INTO quizzes (id,title,description,questions_json,owner_user_id,source_document_id,created_at) VALUES (?,?,?,?,?,?,?)");
const insertAttempt = db.prepare("INSERT INTO attempts (id,user_id,quiz_id,score,total_questions,percentage,passed,created_at) VALUES (?,?,?,?,?,?,?,?)");
const insertDocument = db.prepare("INSERT INTO uploaded_documents (id,filename,original_name,mime_type,size,url,uploaded_at,extracted_text,pages_json,owner_user_id) VALUES (?,?,?,?,?,?,?,?,?,?)");
const insertSpreadsheet = db.prepare("INSERT INTO spreadsheets (id,name,owner_user_id,workspace_id,sheets_json,version,created_at,updated_at,deleted,versions_json) VALUES (?,?,?,?,?,?,?,?,?,?)");
const insertMembership = db.prepare("INSERT INTO workspace_memberships (id,user_id,workspace_id,role,created_at) VALUES (?,?,?,?,?)");

try {
  db.exec("BEGIN IMMEDIATE");
  for (const u of snapshot.users) insertUser.run(u.id, u.name, u.email, u.password, u.createdAt ?? null);
  for (const q of snapshot.quizzes) insertQuiz.run(q.id, q.title, q.description, JSON.stringify(q.questions ?? []), q.ownerUserId ?? null, q.sourceDocumentId ?? null, q.createdAt ?? null);
  for (const a of snapshot.attempts) insertAttempt.run(a.id, a.userId, a.quizId, a.score, a.totalQuestions, a.percentage, a.passed ? 1 : 0, a.createdAt);
  for (const d of snapshot.uploadedDocuments) insertDocument.run(d.id, d.filename, d.originalName, d.mimeType, d.size, d.url, d.uploadedAt, d.extractedText ?? null, d.pages ? JSON.stringify(d.pages) : null, d.ownerUserId ?? null);
  for (const s of snapshot.spreadsheets) insertSpreadsheet.run(s.id, s.name, s.ownerUserId, s.workspaceId, JSON.stringify(s.sheets ?? []), s.version, s.createdAt, s.updatedAt, s.deleted ? 1 : 0, JSON.stringify(s.versions ?? []));
  for (const m of snapshot.workspaceMemberships) insertMembership.run(m.id, m.userId, m.workspaceId, m.role, m.createdAt);
  db.exec("COMMIT");
} catch (error) {
  try { db.exec("ROLLBACK"); } catch {}
  db.close();
  fs.rmSync(sqliteFile, { force: true });
  fail(`transaction rolled back: ${error instanceof Error ? error.message : "unknown error"}`);
}

const checks = {
  users: db.prepare("SELECT COUNT(*) AS n FROM users").get().n,
  quizzes: db.prepare("SELECT COUNT(*) AS n FROM quizzes").get().n,
  attempts: db.prepare("SELECT COUNT(*) AS n FROM attempts").get().n,
  uploadedDocuments: db.prepare("SELECT COUNT(*) AS n FROM uploaded_documents").get().n,
  spreadsheets: db.prepare("SELECT COUNT(*) AS n FROM spreadsheets").get().n,
  workspaceMemberships: db.prepare("SELECT COUNT(*) AS n FROM workspace_memberships").get().n,
};

for (const [key, count] of Object.entries(checks)) {
  if (count !== snapshot[key].length) fail(`integrity check mismatch for ${key}: expected ${snapshot[key].length}, got ${count}`);
}

db.exec("PRAGMA integrity_check");
const integrity = db.prepare("PRAGMA integrity_check").get().integrity_check;
if (integrity !== "ok") fail(`SQLite integrity_check returned ${integrity}`);
db.close();

console.log(JSON.stringify({ ok: true, jsonFile, sqliteFile, backup, counts: checks, integrity }));
