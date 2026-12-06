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
  if (version > 7) throw new Error("Database schema version " + version + " is newer than supported version 7.");
  if (version < 6) throw new Error("Run migrate-sqlite-v6.cjs before v7.");
  if (version === 7) {
    db.exec("COMMIT");
    console.log(JSON.stringify({ ok: true, alreadyUpgraded: true, schemaVersion: 7 }));
    process.exit(0);
  }
  db.exec(`
    ALTER TABLE shop_orders ADD COLUMN provider_transaction_id TEXT;\n    ALTER TABLE shop_products ADD COLUMN formats_json TEXT NOT NULL DEFAULT '[]';
    ALTER TABLE shop_products ADD COLUMN delivery_terms TEXT NOT NULL DEFAULT '';
    ALTER TABLE shop_products ADD COLUMN support_refund_terms TEXT NOT NULL DEFAULT '';
    UPDATE shop_products SET status='draft' WHERE status='published' AND (
      TRIM(name)='' OR TRIM(category)='' OR TRIM(description)='' OR sample_asset_key IS NULL OR
      compatibility_json='[]' OR limitations_json='[]' OR TRIM(license_summary)=''
    );
  `);
  db.exec("PRAGMA user_version=7");
  db.exec("UPDATE migration_metadata SET schema_version=7 WHERE id=1");
  db.exec("COMMIT");
  console.log(JSON.stringify({ ok: true, alreadyUpgraded: false, fromVersion: 6, schemaVersion: 7 }));
} catch (error) {
  try { db.exec("ROLLBACK"); } catch {}
  console.error("SQLite v7 transparency upgrade failed: " + (error instanceof Error ? error.message : "unknown error"));
  process.exitCode = 1;
} finally {
  db.close();
}
