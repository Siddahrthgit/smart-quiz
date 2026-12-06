import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getCapability } from "../capabilities/registry";

declare const require: any;
const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (file: string, options?: { readOnly?: boolean }) => any };

const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")), "iia.sqlite",
));

function open() {
  if (!fs.existsSync(sqliteFile)) throw new Error("SQLite runtime database is missing.");
  const db = new DatabaseSync(sqliteFile);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  return db;
}
const now = () => new Date().toISOString();
function hasActiveEntitlement(db:any,userId:string):boolean {
  const entitlement=db.prepare("SELECT expires_at FROM user_entitlements WHERE user_id=? AND plan_key=?").get(userId,"iia_unlimited");
  const expiresAt=Date.parse(String(entitlement?.expires_at ?? ""));
  return Boolean(entitlement && Number.isFinite(expiresAt) && expiresAt>Date.now());
}
function workspaceAccess(db:any,userId:string,workspaceId:string){return Boolean(db.prepare("SELECT 1 FROM workspace_memberships WHERE user_id=? AND workspace_id=?").get(userId,workspaceId));}

export type ScheduleKind = "once"|"interval";
export type ScheduleStatus = "active"|"paused"|"completed"|"cancelled";

export function createSchedule(input:{
  userId:string;workspaceId:string;projectId?:string;name:string;kind:ScheduleKind;runAt?:string;intervalMinutes?:number;
  capabilityId:string;jobInput?:unknown;requiresApproval?:boolean;
}) {
  const db=open(); try {
    if(!workspaceAccess(db,input.userId,input.workspaceId)) throw new Error("Workspace access denied.");
    if(input.projectId && !db.prepare("SELECT 1 FROM projects WHERE id=? AND user_id=? AND workspace_id=?").get(input.projectId,input.userId,input.workspaceId)) throw new Error("Project access denied.");
    if(!input.name.trim()) throw new Error("Schedule name is required.");
    const capability = getCapability(input.capabilityId);
    if(!capability || capability.status === "planned") throw new Error("Capability is not executable.");
    if(capability.requiresAuthentication && !input.userId) throw new Error("Authentication is required for this capability.");
    if(capability.requiresActiveEntitlement) {
      const entitlement = db.prepare("SELECT expires_at FROM user_entitlements WHERE user_id=? AND plan_key=?").get(input.userId, "iia_unlimited");
      if(!hasActiveEntitlement(db,input.userId)) throw new Error("An active IIA subscription is required for this capability.");
    }
    const requiresApproval = capability.humanApproval || input.requiresApproval === true;
    let nextRun: string;
    if(input.kind==="once"){
      if(!input.runAt || Number.isNaN(Date.parse(input.runAt))) throw new Error("A valid runAt timestamp is required.");
      nextRun=new Date(input.runAt).toISOString();
    } else {
      const intervalMinutes=input.intervalMinutes;
      if(typeof intervalMinutes!=="number" || !Number.isInteger(intervalMinutes) || intervalMinutes<1 || intervalMinutes>525600) {
        throw new Error("intervalMinutes must be 1 to 525600.");
      }
      nextRun=new Date(Date.now()+intervalMinutes*60000).toISOString();
    }
    const id=randomUUID(), ts=now();
    db.prepare(`INSERT INTO schedules
      (id,user_id,workspace_id,project_id,name,kind,status,run_at,interval_minutes,next_run_at,capability_id,job_input_json,requires_approval,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id,input.userId,input.workspaceId,input.projectId||null,input.name.trim(),input.kind,"active",
      input.kind==="once"?nextRun:null,input.kind==="interval"?input.intervalMinutes:null,nextRun,input.capabilityId,
      JSON.stringify(input.jobInput??{}),requiresApproval?1:0,ts,ts);
    return getSchedule(id,input.userId);
  } finally { db.close(); }
}

export function getSchedule(id:string,userId:string){
  const db=open(); try {
    const row=db.prepare("SELECT * FROM schedules WHERE id=? AND user_id=?").get(id,userId);
    if(!row || !workspaceAccess(db,userId,row.workspace_id)) return undefined;
    return {...row,jobInput:JSON.parse(row.job_input_json||"{}"),requiresApproval:Boolean(row.requires_approval)};
  } finally { db.close(); }
}

export function listSchedules(userId:string,workspaceId:string){
  const db=open(); try {
    if(!workspaceAccess(db,userId,workspaceId)) throw new Error("Workspace access denied.");
    return db.prepare("SELECT * FROM schedules WHERE user_id=? AND workspace_id=? ORDER BY next_run_at ASC").all(userId,workspaceId)
      .map((x:any)=>({...x,jobInput:JSON.parse(x.job_input_json||"{}"),requiresApproval:Boolean(x.requires_approval)}));
  } finally { db.close(); }
}

export function updateSchedule(id:string,userId:string,input:{name?:string;status?:ScheduleStatus;runAt?:string;intervalMinutes?:number;jobInput?:unknown}){
  const db=open(); try {
    const row=db.prepare("SELECT * FROM schedules WHERE id=? AND user_id=?").get(id,userId);
    if(!row || !workspaceAccess(db,userId,row.workspace_id)) return undefined;
    const name=typeof input.name==="string"?input.name.trim():row.name;
    const status=input.status||row.status;
    let next=row.next_run_at, runAt=row.run_at, interval=row.interval_minutes;
    if(input.runAt!==undefined){if(row.kind!=="once")throw new Error("runAt is only valid for once schedules."); next=new Date(input.runAt).toISOString();runAt=next;}
    if(input.intervalMinutes!==undefined){if(row.kind!=="interval"||!Number.isInteger(input.intervalMinutes)||input.intervalMinutes<1||input.intervalMinutes>525600)throw new Error("Invalid interval."); interval=input.intervalMinutes;next=new Date(Date.now()+interval*60000).toISOString();}
    db.prepare("UPDATE schedules SET name=?,status=?,run_at=?,interval_minutes=?,next_run_at=?,job_input_json=?,updated_at=? WHERE id=? AND user_id=?")
      .run(name,status,runAt,interval,next,input.jobInput!==undefined?JSON.stringify(input.jobInput):row.job_input_json,now(),id,userId);
    return getSchedule(id,userId);
  } finally { db.close(); }
}

export function cancelSchedule(id:string,userId:string){return updateSchedule(id,userId,{status:"cancelled"});}

export function claimDueSchedules(limit=10){
  const db=open(); try {
    db.exec("BEGIN IMMEDIATE");
    const due=db.prepare("SELECT * FROM schedules WHERE status='active' AND next_run_at<=? ORDER BY next_run_at ASC LIMIT ?").all(now(),limit);
    const claimed:any[]=[];
    for(const row of due){
      const capability=getCapability(row.capability_id);
      if(!capability || capability.status==="planned"){
        db.prepare("UPDATE schedules SET status='paused',updated_at=? WHERE id=? AND status='active'")
          .run(now(),row.id);
        continue;
      }
      if(capability.requiresActiveEntitlement){
        const entitlement=db.prepare("SELECT expires_at FROM user_entitlements WHERE user_id=? AND plan_key=?")
          .get(row.user_id,"iia_unlimited");
        if(!hasActiveEntitlement(db,row.user_id)){
          // Access is checked again at execution time, not only when the schedule is created.
          db.prepare("UPDATE schedules SET status='paused',updated_at=? WHERE id=? AND status='active'")
            .run(now(),row.id);
          continue;
        }
      }
      const claimId=randomUUID(), ts=now();
      const jobId=randomUUID();
      db.prepare(`INSERT INTO jobs
        (id,user_id,workspace_id,project_id,capability_id,status,input_json,attempt,max_attempts,available_at,correlation_id,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(jobId,row.user_id,row.workspace_id,row.project_id,row.capability_id,
        row.requires_approval?"waiting_approval":"queued",row.job_input_json,0,3,ts,claimId,ts,ts);
      let nextStatus="active", nextRun:string|null=null;
      if(row.kind==="interval") nextRun=new Date(Date.parse(row.next_run_at)+Number(row.interval_minutes)*60000).toISOString();
      else nextStatus="completed";
      db.prepare("UPDATE schedules SET status=?,next_run_at=?,last_run_at=?,last_job_id=?,updated_at=? WHERE id=? AND status='active' AND next_run_at<=?")
        .run(nextStatus,nextRun,ts,jobId,ts,row.id,row.next_run_at);
      claimed.push({scheduleId:row.id,jobId});
    }
    db.exec("COMMIT"); return claimed;
  } catch(e){try{db.exec("ROLLBACK")}catch{};throw e;} finally{db.close();}
}
