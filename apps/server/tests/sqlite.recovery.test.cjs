const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

test("SQLite database can be copied and restored with integrity intact", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-recovery-"));
  const dataFile = path.join(dir, "store.json");
  const paymentsFile = path.join(dir, "payments.json");
  const sqliteFile = path.join(dir, "iia.sqlite");
  const backupFile = path.join(dir, "iia.sqlite.backup");
  fs.writeFileSync(dataFile, JSON.stringify({users:[],quizzes:[],attempts:[],uploadedDocuments:[],spreadsheets:[],workspaceMemberships:[]}));
  fs.writeFileSync(paymentsFile, JSON.stringify({orders:[],entitlements:[]}));
  const env={...process.env,DATA_FILE:dataFile,PAYMENTS_DATA_FILE:paymentsFile,SQLITE_DATA_FILE:sqliteFile};
  const migrate=spawnSync(process.execPath,["scripts/migrate-json-to-sqlite.cjs"],{cwd:path.resolve(__dirname,".."),env,encoding:"utf8"});
  assert.equal(migrate.status,0,migrate.stderr);
  fs.copyFileSync(sqliteFile,backupFile);
  fs.writeFileSync(sqliteFile,Buffer.from("corrupted"));
  fs.copyFileSync(backupFile,sqliteFile);
  const check=spawnSync(process.execPath,["-e",`const {DatabaseSync}=require("node:sqlite");const db=new DatabaseSync(process.env.SQLITE_DATA_FILE,{readOnly:true});console.log(db.prepare("PRAGMA integrity_check").get().integrity_check);db.close();`],{env,encoding:"utf8"});
  assert.equal(check.status,0,check.stderr);
  assert.equal(check.stdout.trim(),"ok");
});
