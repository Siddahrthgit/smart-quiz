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
 if(version>4) throw new Error("Database schema version "+version+" is newer than supported version 4.");
 if(version<3) throw new Error("Run migrate-sqlite-v3.cjs before v4.");
 if(version===4){db.exec("COMMIT");console.log(JSON.stringify({ok:true,alreadyUpgraded:true,schemaVersion:4}));process.exit(0);}
 db.exec(`
 CREATE TABLE IF NOT EXISTS schedules (
   id TEXT PRIMARY KEY NOT NULL,
   user_id TEXT NOT NULL,
   workspace_id TEXT NOT NULL,
   project_id TEXT,
   name TEXT NOT NULL,
   kind TEXT NOT NULL CHECK(kind IN ('once','interval')),
   status TEXT NOT NULL CHECK(status IN ('active','paused','completed','cancelled')),
   run_at TEXT,
   interval_minutes INTEGER,
   next_run_at TEXT NOT NULL,
   capability_id TEXT NOT NULL,
   job_input_json TEXT NOT NULL DEFAULT '{}',
   requires_approval INTEGER NOT NULL DEFAULT 0 CHECK(requires_approval IN (0,1)),
   last_run_at TEXT,
   last_job_id TEXT,
   created_at TEXT NOT NULL,
   updated_at TEXT NOT NULL,
   FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
   FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
   FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
 );
 CREATE INDEX IF NOT EXISTS schedules_due_idx ON schedules(status,next_run_at);
 CREATE INDEX IF NOT EXISTS schedules_owner_idx ON schedules(user_id,workspace_id,next_run_at);
 `);
 db.exec("PRAGMA user_version=4");
 db.exec("UPDATE migration_metadata SET schema_version=4 WHERE id=1");
 db.exec("COMMIT"); console.log(JSON.stringify({ok:true,alreadyUpgraded:false,schemaVersion:4}));
}catch(e){try{db.exec("ROLLBACK")}catch{};try{db.close()}catch{};console.error("SQLite v4 upgrade failed: "+(e instanceof Error?e.message:"unknown error"));process.exitCode=1}
