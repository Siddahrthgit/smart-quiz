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
  if(version>3) throw new Error("Database schema version "+version+" is newer than supported version 3.");
  if(version<2) throw new Error("Run migrate-sqlite-v2.cjs before v3.");
  if(version===3){db.exec("COMMIT");console.log(JSON.stringify({ok:true,alreadyUpgraded:true,schemaVersion:3}));process.exit(0);}
  db.exec(`
    CREATE TABLE IF NOT EXISTS project_context (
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
    CREATE INDEX IF NOT EXISTS project_context_project_idx ON project_context(project_id,updated_at);
  `);
  db.exec("PRAGMA user_version=3");
  db.exec("UPDATE migration_metadata SET schema_version=3 WHERE id=1");
  db.exec("COMMIT");
  console.log(JSON.stringify({ok:true,alreadyUpgraded:false,schemaVersion:3}));
}catch(e){try{db.exec("ROLLBACK")}catch{};try{db.close()}catch{};console.error("SQLite v3 upgrade failed: "+(e instanceof Error?e.message:"unknown error"));process.exitCode=1}
