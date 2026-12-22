#!/usr/bin/env node
const fs=require("node:fs");
const path=require("node:path");
const {DatabaseSync}=require("node:sqlite");
const sqliteFile=path.resolve(process.env.SQLITE_DATA_FILE || path.join(path.dirname(process.env.DATA_FILE || path.join(process.cwd(),"data","store.json")),"iia.sqlite"));
if(!fs.existsSync(sqliteFile)) throw new Error("SQLite database not found: "+sqliteFile);
const db=new DatabaseSync(sqliteFile);
try{
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
  const version=Number(db.prepare("PRAGMA user_version").get().user_version);
  if(version>7) throw new Error("Database schema version "+version+" is newer than supported version 7.");
  if(version<4) throw new Error("Run migrate-sqlite-v4.cjs before v5.");
  if(version>=5){
    db.exec("COMMIT");
    console.log(JSON.stringify({ok:true,alreadyUpgraded:true,schemaVersion:version}));
    process.exit(0);
  }
  db.exec(`
    ALTER TABLE jobs ADD COLUMN worker_id TEXT;
    ALTER TABLE jobs ADD COLUMN claim_token TEXT;
    ALTER TABLE jobs ADD COLUMN lease_expires_at TEXT;
    CREATE INDEX IF NOT EXISTS jobs_lease_expiry_idx ON jobs(status,lease_expires_at);
  `);
  // Deployment stops the worker before migration; a running row is orphaned.
  const recoveredAt=new Date().toISOString();
  db.prepare(`UPDATE jobs SET
    status=CASE WHEN attempt<max_attempts THEN 'retrying' ELSE 'failed' END,
    failure_code='WORKER_RESTART_RECOVERY',
    failure_message='The application restarted before this job completed.',
    available_at=?,worker_id=NULL,claim_token=NULL,lease_expires_at=NULL,updated_at=?
    WHERE status='running'`).run(recoveredAt,recoveredAt);
  db.exec("PRAGMA user_version=5");
  db.exec("UPDATE migration_metadata SET schema_version=5 WHERE id=1");
  db.exec("COMMIT");
  console.log(JSON.stringify({ok:true,alreadyUpgraded:false,schemaVersion:5}));
}catch(e){
  try{db.exec("ROLLBACK")}catch{}
  try{db.close()}catch{}
  console.error("SQLite v5 upgrade failed: "+(e instanceof Error?e.message:"unknown error"));
  process.exitCode=1;
}