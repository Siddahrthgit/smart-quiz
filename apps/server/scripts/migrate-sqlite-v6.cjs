#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));
if (!fs.existsSync(sqliteFile)) throw new Error("SQLite database not found: " + sqliteFile);

const db = new DatabaseSync(sqliteFile);
try {
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
  const version = Number(db.prepare("PRAGMA user_version").get().user_version);
  if (version > 6) throw new Error("Database schema version " + version + " is newer than supported version 6.");
  if (version < 5) throw new Error("Run migrate-sqlite-v5.cjs before v6.");
  if (version === 6) {
    db.exec("COMMIT");
    console.log(JSON.stringify({ ok: true, alreadyUpgraded: true, schemaVersion: 6 }));
    process.exit(0);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS dia_bridge_cases (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'received',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      agent_plan_json TEXT NOT NULL,
      agent_summary TEXT,
      response_draft TEXT,
      escalation_reason TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS dia_bridge_cases_user_updated_idx
      ON dia_bridge_cases(user_id, updated_at DESC);
    CREATE TABLE IF NOT EXISTS dia_bridge_case_events (
      id TEXT PRIMARY KEY NOT NULL,
      case_id TEXT NOT NULL REFERENCES dia_bridge_cases(id) ON DELETE CASCADE,
      actor_type TEXT NOT NULL,
      actor_id TEXT,
      event_type TEXT NOT NULL,
      detail_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS dia_bridge_case_events_case_idx
      ON dia_bridge_case_events(case_id, created_at);
  `);
  db.exec("PRAGMA user_version=6");
  db.prepare("UPDATE migration_metadata SET schema_version=6 WHERE id=1").run();
  db.exec("COMMIT");
  console.log(JSON.stringify({ ok: true, alreadyUpgraded: false, schemaVersion: 6 }));
} catch (error) {
  try { db.exec("ROLLBACK"); } catch {}
  try { db.close(); } catch {}
  console.error("SQLite v6 upgrade failed: " + (error instanceof Error ? error.message : "unknown error"));
  process.exitCode = 1;
} finally {
  try { db.close(); } catch {}
}
