#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

process.umask(0o077);
const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));
if (!fs.existsSync(sqliteFile)) throw new Error("SQLite database not found: " + sqliteFile);

const db = new DatabaseSync(sqliteFile);
try {
  db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE");
  const version = Number(db.prepare("PRAGMA user_version").get().user_version);
  if (version > 2) throw new Error("Database schema version " + version + " is newer than supported version 2.");
  if (version === 2) {
    db.exec("COMMIT");
    console.log(JSON.stringify({ ok: true, alreadyUpgraded: true, schemaVersion: 2 }));
    process.exit(0);
  }
  if (version !== 1) throw new Error("Expected SQLite schema version 1 before v2 upgrade, got " + version);

  db.exec(`
    CREATE TABLE projects (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL,
      name TEXT NOT NULL,
      project_type TEXT NOT NULL,
      discipline TEXT NOT NULL,
      jurisdiction TEXT,
      standard TEXT,
      assumptions_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL CHECK(status IN ('draft','active','review','accepted','archived')),
      revision INTEGER NOT NULL DEFAULT 1,
      acceptance_status TEXT NOT NULL CHECK(acceptance_status IN ('not_reviewed','pending','approved','rejected')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    );

    CREATE TABLE artifacts (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL,
      project_id TEXT,
      job_id TEXT,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      storage_path TEXT,
      content_sha256 TEXT,
      size_bytes INTEGER,
      revision INTEGER NOT NULL DEFAULT 1,
      verification_status TEXT NOT NULL CHECK(verification_status IN ('unverified','verified','rejected')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
    );

    CREATE TABLE jobs (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL,
      project_id TEXT,
      capability_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('created','queued','running','waiting_approval','retrying','completed','failed','cancelled','refunded')),
      input_json TEXT NOT NULL DEFAULT '{}',
      output_artifact_id TEXT,
      attempt INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 3,
      available_at TEXT NOT NULL,
      started_at TEXT,
      completed_at TEXT,
      failure_code TEXT,
      failure_message TEXT,
      correlation_id TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL,
      FOREIGN KEY(output_artifact_id) REFERENCES artifacts(id) ON DELETE SET NULL
    );

    CREATE TABLE job_steps (
      id TEXT PRIMARY KEY NOT NULL,
      job_id TEXT NOT NULL,
      step_index INTEGER NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('agent','tool','verification','approval')),
      target_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('created','queued','running','waiting_approval','retrying','completed','failed','cancelled','refunded')),
      input_json TEXT NOT NULL DEFAULT '{}',
      output_json TEXT,
      attempt INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(job_id, step_index),
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );

    CREATE TABLE usage_events (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      workspace_id TEXT,
      job_id TEXT,
      capability_id TEXT NOT NULL,
      units INTEGER NOT NULL CHECK(units > 0),
      unit_type TEXT NOT NULL CHECK(unit_type IN ('job','token','minute','file','demo')),
      created_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL,
      FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE SET NULL
    );

    CREATE TABLE audit_events (
      id TEXT PRIMARY KEY NOT NULL,
      actor_user_id TEXT,
      workspace_id TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT NOT NULL,
      outcome TEXT NOT NULL CHECK(outcome IN ('success','denied','failure')),
      correlation_id TEXT NOT NULL,
      metadata_json TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(actor_user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL
    );

    CREATE TABLE idempotency_keys (
      key TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      route TEXT NOT NULL,
      response_status INTEGER,
      response_json TEXT,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX jobs_queue_idx ON jobs(status, available_at, created_at);
    CREATE INDEX jobs_user_idx ON jobs(user_id, created_at);
    CREATE INDEX projects_workspace_idx ON projects(workspace_id, updated_at);
    CREATE INDEX artifacts_project_idx ON artifacts(project_id, created_at);
    CREATE INDEX usage_user_idx ON usage_events(user_id, created_at);
    CREATE INDEX audit_workspace_idx ON audit_events(workspace_id, created_at);\n    CREATE TABLE project_context (
      id TEXT PRIMARY KEY NOT NULL,
      project_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      workspace_id TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('note','instruction','requirement','decision','memory')),
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
    );
    CREATE INDEX project_context_project_idx ON project_context(project_id, updated_at);


    UPDATE migration_metadata SET schema_version=2 WHERE id=1;
  `);
  db.exec("PRAGMA user_version = 2");
  db.exec("COMMIT");
  db.close();
  console.log(JSON.stringify({ ok: true, alreadyUpgraded: false, schemaVersion: 2 }));
} catch (error) {
  try { db.exec("ROLLBACK"); } catch {}
  try { db.close(); } catch {}
  console.error("SQLite v2 upgrade failed: " + (error instanceof Error ? error.message : "unknown error"));
  process.exitCode = 1;
}
