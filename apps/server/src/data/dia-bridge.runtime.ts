import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

declare const require: any;
const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (file: string) => any };

const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));

function open() {
  if (!fs.existsSync(sqliteFile)) throw new Error("Dia Bridge requires the configured SQLite database.");
  const db = new DatabaseSync(sqliteFile);
  db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  const tables = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((row: any) => row.name));
  if (!tables.has("dia_bridge_cases") || !tables.has("dia_bridge_case_events")) {
    db.close();
    throw new Error("Dia Bridge database schema is missing. Run the controlled SQLite v6 migration before enabling Dia Bridge.");
  }
  return db;
}

function now() { return new Date().toISOString(); }
function parseJson(value: unknown, fallback: unknown) {
  if (typeof value !== "string") return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}
function shape(row: any) {
  if (!row) return undefined;
  const { agent_plan_json, ...rest } = row;
  return { ...rest, agentPlan: parseJson(agent_plan_json, []) };
}

export function createDiaBridgeCase(input: {
  userId: string; category: string; subject: string; message: string; agentPlan: unknown;
}) {
  const db = open();
  try {
    const id = randomUUID(), timestamp = now();
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`INSERT INTO dia_bridge_cases
      (id,user_id,category,priority,status,subject,message,agent_plan_json,created_at,updated_at)
      VALUES (?,?,?,'normal','received',?,?,?,?,?)`)
      .run(id,input.userId,input.category,input.subject,input.message,JSON.stringify(input.agentPlan),timestamp,timestamp);
    db.prepare(`INSERT INTO dia_bridge_case_events
      (id,case_id,actor_type,actor_id,event_type,detail_json,created_at)
      VALUES (?,?, 'user', ?, 'case_received', ?, ?)`)
      .run(randomUUID(),id,input.userId,JSON.stringify({ category: input.category }),timestamp);
    db.exec("COMMIT");
    return shape(db.prepare("SELECT * FROM dia_bridge_cases WHERE id=? AND user_id=?").get(id,input.userId));
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch {}
    throw error;
  } finally { db.close(); }
}

export function updateDiaBridgeAnalysis(input: {
  caseId: string; userId: string; summary: string; responseDraft: string; priority: string; escalationReason?: string;
}) {
  const db = open();
  try {
    const timestamp = now();
    const result = db.prepare(`UPDATE dia_bridge_cases
      SET agent_summary=?,response_draft=?,priority=?,status='waiting_team',escalation_reason=?,updated_at=?
      WHERE id=? AND user_id=? AND status='received'`)
      .run(input.summary,input.responseDraft,input.priority,input.escalationReason ?? null,timestamp,input.caseId,input.userId);
    if (Number(result.changes) > 0) {
      db.prepare(`INSERT INTO dia_bridge_case_events
        (id,case_id,actor_type,actor_id,event_type,detail_json,created_at)
        VALUES (?,?, 'agent', NULL, 'agent_review_completed', ?, ?)`)
        .run(randomUUID(),input.caseId,JSON.stringify({ priority: input.priority, escalated: Boolean(input.escalationReason) }),timestamp);
    }
    return shape(db.prepare("SELECT * FROM dia_bridge_cases WHERE id=? AND user_id=?").get(input.caseId,input.userId));
  } finally { db.close(); }
}

export function listDiaBridgeCases(userId: string, limit = 50) {
  const db = open();
  try {
    return db.prepare("SELECT * FROM dia_bridge_cases WHERE user_id=? ORDER BY updated_at DESC LIMIT ?")
      .all(userId,Math.max(1,Math.min(100,limit))).map(shape);
  } finally { db.close(); }
}

export function listAllDiaBridgeCases(limit = 100) {
  const db = open();
  try {
    return db.prepare("SELECT * FROM dia_bridge_cases ORDER BY updated_at DESC LIMIT ?")
      .all(Math.max(1,Math.min(200,limit))).map(shape);
  } finally { db.close(); }
}

export function getDiaBridgeCase(caseId: string, userId: string) {
  const db = open();
  try {
    const item = shape(db.prepare("SELECT * FROM dia_bridge_cases WHERE id=? AND user_id=?").get(caseId,userId));
    if (!item) return undefined;
    const events = db.prepare(`SELECT actor_type AS actorType,event_type AS eventType,detail_json AS detailJson,created_at AS createdAt
      FROM dia_bridge_case_events WHERE case_id=? ORDER BY created_at ASC`).all(caseId)
      .map((event: any) => ({ ...event, detail: parseJson(event.detailJson, {}) }));
    return { ...item, events };
  } finally { db.close(); }
}
