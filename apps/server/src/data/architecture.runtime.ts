import fs from "node:fs";
import path from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { getCapability } from "../capabilities/registry";

declare const require: any;
const { DatabaseSync } = require("node:sqlite") as {
  DatabaseSync: new (file: string, options?: { readOnly?: boolean }) => any;
};

export type ProjectStatus = "draft" | "active" | "review" | "accepted" | "archived";
export type AcceptanceStatus = "not_reviewed" | "pending" | "approved" | "rejected";
export type JobStatus = "created" | "queued" | "running" | "waiting_approval" | "retrying" | "completed" | "failed" | "cancelled" | "refunded";

const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));

function open() {
  if (!fs.existsSync(sqliteFile)) throw new Error("SQLite runtime database is missing.");
  const db = new DatabaseSync(sqliteFile);
  db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return db;
}
function now() { return new Date().toISOString(); }
function hasActiveIiaEntitlement(db:any,userId:string):boolean {
  const entitlement=db.prepare("SELECT expires_at FROM user_entitlements WHERE user_id=? AND plan_key=?").get(userId,"iia_unlimited");
  const expiresAt=Date.parse(String(entitlement?.expires_at ?? ""));
  return Boolean(entitlement && Number.isFinite(expiresAt) && expiresAt>Date.now());
}
function parseJson(value: unknown, fallback: any) {
  if (typeof value !== "string" || !value) return fallback;
  try { return JSON.parse(value); } catch { throw new Error("Invalid persisted JSON."); }
}
function workspaceAccess(db: any, userId: string, workspaceId: string) {
  return Boolean(db.prepare("SELECT 1 FROM workspace_memberships WHERE user_id=? AND workspace_id=?").get(userId, workspaceId));
}
function requireAccess(db: any, userId: string, workspaceId: string) {
  if (!workspaceAccess(db, userId, workspaceId)) throw new Error("Workspace access denied.");
}

export function createProject(input: {
  userId: string; workspaceId: string; name: string; projectType: string; discipline: string;
  jurisdiction?: string; standard?: string; assumptions?: unknown[];
}) {
  const db = open();
  try {
    requireAccess(db, input.userId, input.workspaceId);
    const id = randomUUID(); const timestamp = now();
    db.prepare(`INSERT INTO projects
      (id,user_id,workspace_id,name,project_type,discipline,jurisdiction,standard,assumptions_json,status,revision,acceptance_status,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,'draft',1,'not_reviewed',?,?)`)
      .run(id,input.userId,input.workspaceId,input.name.trim(),input.projectType.trim(),input.discipline.trim(),
        input.jurisdiction?.trim() || null,input.standard?.trim() || null,JSON.stringify(input.assumptions ?? []),timestamp,timestamp);
    return getProject(id,input.userId);
  } finally { db.close(); }
}

export type ProjectContextRecord = {
  id:string; projectId:string; userId:string; workspaceId:string; kind:"note"|"instruction"|"requirement"|"decision"|"memory";
  title:string; content:string; createdAt:string; updatedAt:string;
};

function assertProjectAccess(db:any, projectId:string, userId:string) {
  const p=db.prepare("SELECT id,workspace_id FROM projects WHERE id=? AND user_id=?").get(projectId,userId);
  if(!p || !workspaceAccess(db,userId,p.workspace_id)) throw new Error("Project access denied.");
  return p;
}

export function listProjectContext(projectId:string,userId:string) {
  const db=open(); try {
    const p=assertProjectAccess(db,projectId,userId);
    return db.prepare("SELECT id,project_id AS projectId,user_id AS userId,workspace_id AS workspaceId,kind,title,content,created_at AS createdAt,updated_at AS updatedAt FROM project_context WHERE project_id=? ORDER BY updated_at DESC")
      .all(p.id).map((x:any)=>x as ProjectContextRecord);
  } finally { db.close(); }
}

export function createProjectContext(input:{projectId:string;userId:string;kind:ProjectContextRecord["kind"];title:string;content:string}) {
  const db=open(); try {
    const p=assertProjectAccess(db,input.projectId,input.userId);
    if(!input.title.trim() || !input.content.trim()) throw new Error("Context title and content are required.");
    if(input.title.length>200 || input.content.length>20000) throw new Error("Context exceeds allowed size.");
    const id=randomUUID(), timestamp=now();
    db.prepare("INSERT INTO project_context (id,project_id,user_id,workspace_id,kind,title,content,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)")
      .run(id,p.id,input.userId,p.workspace_id,input.kind,input.title.trim(),input.content.trim(),timestamp,timestamp);
    return db.prepare("SELECT id,project_id AS projectId,user_id AS userId,workspace_id AS workspaceId,kind,title,content,created_at AS createdAt,updated_at AS updatedAt FROM project_context WHERE id=?").get(id);
  } finally { db.close(); }
}

export function updateProjectContext(id:string,userId:string,input:{title?:string;content?:string;kind?:ProjectContextRecord["kind"]}) {
  const db=open(); try {
    const row=db.prepare("SELECT * FROM project_context WHERE id=? AND user_id=?").get(id,userId);
    if(!row || !workspaceAccess(db,userId,row.workspace_id)) return undefined;
    const title=typeof input.title==="string" ? input.title.trim() : row.title;
    const content=typeof input.content==="string" ? input.content.trim() : row.content;
    const kind=input.kind || row.kind;
    if(!title || !content) throw new Error("Context title and content are required.");
    if(title.length>200 || content.length>20000) throw new Error("Context exceeds allowed size.");
    db.prepare("UPDATE project_context SET kind=?,title=?,content=?,updated_at=? WHERE id=? AND user_id=?").run(kind,title,content,now(),id,userId);
    return db.prepare("SELECT id,project_id AS projectId,user_id AS userId,workspace_id AS workspaceId,kind,title,content,created_at AS createdAt,updated_at AS updatedAt FROM project_context WHERE id=?").get(id);
  } finally { db.close(); }
}

export function deleteProjectContext(id:string,userId:string) {
  const db=open(); try {
    const row=db.prepare("SELECT * FROM project_context WHERE id=? AND user_id=?").get(id,userId);
    if(!row || !workspaceAccess(db,userId,row.workspace_id)) return false;
    db.prepare("DELETE FROM project_context WHERE id=? AND user_id=?").run(id,userId);
    return true;
  } finally { db.close(); }
}

export function listProjects(userId: string, workspaceId: string) {
  const db=open(); try {
    requireAccess(db,userId,workspaceId);
    return db.prepare("SELECT * FROM projects WHERE user_id=? AND workspace_id=? ORDER BY updated_at DESC")
      .all(userId,workspaceId).map((p:any)=>({...p,assumptions:parseJson(p.assumptions_json,[])}));
  } finally { db.close(); }
}

export function getProject(id: string,userId:string) {
  const db=open(); try {
    const p=db.prepare("SELECT * FROM projects WHERE id=? AND user_id=?").get(id,userId);
    if(!p)return undefined;
    if(!workspaceAccess(db,userId,p.workspace_id))return undefined;
    return {...p,assumptions:parseJson(p.assumptions_json,[])};
  } finally { db.close(); }
}

export function updateProject(id:string,userId:string,input:Partial<{
  name:string; projectType:string; discipline:string; jurisdiction:string; standard:string;
  assumptions:unknown[]; status:ProjectStatus; acceptanceStatus:AcceptanceStatus;
}>) {
  const db=open(); try {
    const p=db.prepare("SELECT * FROM projects WHERE id=? AND user_id=?").get(id,userId);
    if(!p || !workspaceAccess(db,userId,p.workspace_id)) return undefined;
    const next = {
      name: input.name?.trim() || p.name,
      projectType: input.projectType?.trim() || p.project_type,
      discipline: input.discipline?.trim() || p.discipline,
      jurisdiction: input.jurisdiction?.trim() || p.jurisdiction,
      standard: input.standard?.trim() || p.standard,
      assumptions: input.assumptions ?? parseJson(p.assumptions_json,[]),
      status: input.status || p.status,
      acceptanceStatus: input.acceptanceStatus || p.acceptance_status,
    };
    db.prepare(`UPDATE projects SET name=?,project_type=?,discipline=?,jurisdiction=?,standard=?,assumptions_json=?,
      status=?,acceptance_status=?,revision=revision+1,updated_at=? WHERE id=? AND user_id=?`)
      .run(next.name,next.projectType,next.discipline,next.jurisdiction,next.standard,JSON.stringify(next.assumptions),
        next.status,next.acceptanceStatus,now(),id,userId);
    return getProject(id,userId);
  } finally { db.close(); }
}

export function createArtifact(input:{
  userId:string;workspaceId:string;projectId?:string;jobId?:string;jobClaimToken?:string;kind:string;name:string;
  mimeType:string;storagePath?:string;contentSha256?:string;sizeBytes?:number;
}) {
  const db=open();
  const fenced=Boolean(input.jobClaimToken);
  try {
    if(fenced) db.exec("BEGIN IMMEDIATE");
    requireAccess(db,input.userId,input.workspaceId);
    if(fenced) {
      const claim=db.prepare("SELECT 1 FROM jobs WHERE id=? AND user_id=? AND status='running' AND claim_token=? AND lease_expires_at>?")
        .get(input.jobId,input.userId,input.jobClaimToken,now());
      if(!claim) throw new Error("Job execution lease was lost before artifact creation.");
    }
    if(input.projectId){
      const p=db.prepare("SELECT 1 FROM projects WHERE id=? AND user_id=? AND workspace_id=?").get(input.projectId,input.userId,input.workspaceId);
      if(!p) throw new Error("Project access denied.");
    }
    const id=randomUUID(); const timestamp=now();
    db.prepare(`INSERT INTO artifacts
      (id,user_id,workspace_id,project_id,job_id,kind,name,mime_type,storage_path,content_sha256,size_bytes,revision,verification_status,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1,'unverified',?,?)`)
      .run(id,input.userId,input.workspaceId,input.projectId||null,input.jobId||null,input.kind,input.name,input.mimeType,
        input.storagePath||null,input.contentSha256||null,input.sizeBytes ?? null,timestamp,timestamp);
    if(fenced) db.exec("COMMIT");
    return db.prepare("SELECT * FROM artifacts WHERE id=?").get(id);
  } catch(error) {
    if(fenced) { try { db.exec("ROLLBACK"); } catch {} }
    throw error;
  } finally { db.close(); }
}

export function getArtifact(id:string,userId:string) {
  const db=open(); try {
    const artifact=db.prepare("SELECT * FROM artifacts WHERE id=? AND user_id=?").get(id,userId);
    if(!artifact || !workspaceAccess(db,userId,artifact.workspace_id)) return undefined;
    return artifact;
  } finally { db.close(); }
}

export function verifyArtifact(id:string,userId:string,status:"verified"|"rejected",jobClaimToken?:string) {
  const db=open();
  const fenced=Boolean(jobClaimToken);
  try {
    if(fenced) db.exec("BEGIN IMMEDIATE");
    const artifact=db.prepare("SELECT * FROM artifacts WHERE id=? AND user_id=?").get(id,userId);
    if(!artifact || !workspaceAccess(db,userId,artifact.workspace_id)) {
      if(fenced) db.exec("ROLLBACK");
      return undefined;
    }
    if(fenced) {
      const claim=db.prepare("SELECT 1 FROM jobs WHERE id=? AND user_id=? AND status='running' AND claim_token=? AND lease_expires_at>?")
        .get(artifact.job_id,userId,jobClaimToken,now());
      if(!claim) throw new Error("Job execution lease was lost before artifact verification.");
    }
    if(status==="verified"){
      if(typeof artifact.storage_path!=="string" || !fs.existsSync(artifact.storage_path)) throw new Error("Artifact file is missing.");
      const digest=createHash("sha256").update(fs.readFileSync(artifact.storage_path)).digest("hex");
      if(typeof artifact.content_sha256!=="string" || digest!==artifact.content_sha256) throw new Error("Artifact content hash verification failed.");
      if(typeof artifact.size_bytes==="number" && fs.statSync(artifact.storage_path).size!==artifact.size_bytes) throw new Error("Artifact size verification failed.");
    }
    db.prepare("UPDATE artifacts SET verification_status=?,updated_at=? WHERE id=? AND user_id=?")
      .run(status,now(),id,userId);
    if(fenced) db.exec("COMMIT");
    return getArtifact(id,userId);
  } catch(error) {
    if(fenced) { try { db.exec("ROLLBACK"); } catch {} }
    throw error;
  } finally { db.close(); }
}

export function createJob(input:{
  userId:string;workspaceId:string;projectId?:string;capabilityId:string;input?:unknown;maxAttempts?:number;requiresApproval?:boolean;
}) {
  const db=open(); try {
    requireAccess(db,input.userId,input.workspaceId);
    const capability=getCapability(input.capabilityId);
    if(input.capabilityId!=="IIA-0090" && (!capability || capability.status==="planned")){
      throw new Error("Capability is not registered as executable.");
    }
    if(capability?.requiresActiveEntitlement || input.capabilityId==="IIA-0090"){
      if(!hasActiveIiaEntitlement(db,input.userId)) throw new Error("An active IIA subscription is required to queue this capability.");
    }
    const requiresApproval=Boolean(capability?.humanApproval || input.requiresApproval);
    const id=randomUUID(); const timestamp=now(); const correlationId=randomUUID();
    if(input.projectId){
      const p=db.prepare("SELECT 1 FROM projects WHERE id=? AND user_id=? AND workspace_id=?").get(input.projectId,input.userId,input.workspaceId);
      if(!p) throw new Error("Project access denied.");
    }
    let jobInput: any = input.input ?? {};
    if (input.projectId) {
      const context = db.prepare("SELECT kind,title,substr(content,1,4000) AS content FROM project_context WHERE project_id=? ORDER BY updated_at DESC LIMIT 30").all(input.projectId);
      jobInput = {
        ...(jobInput && typeof jobInput === "object" && !Array.isArray(jobInput) ? jobInput : { message: String(jobInput) }),
        projectContext: context,
      };
    }
    db.prepare(`INSERT INTO jobs
      (id,user_id,workspace_id,project_id,capability_id,status,input_json,attempt,max_attempts,available_at,correlation_id,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?, ?, ?)`)
      .run(id,input.userId,input.workspaceId,input.projectId||null,input.capabilityId,requiresApproval ? "waiting_approval" : "queued",JSON.stringify(jobInput),
        0,Math.max(1,Math.min(10,input.maxAttempts ?? 3)),timestamp,correlationId,timestamp,timestamp);
    return getJob(id,input.userId);
  } finally { db.close(); }
}

export function getJobForWorker(id:string) {
  const db=open(); try {
    const job=db.prepare("SELECT * FROM jobs WHERE id=?").get(id);
    if(!job)return undefined;
    return {...job,input:parseJson(job.input_json,{})};
  } finally { db.close(); }
}

export function getJob(id:string,userId:string) {
  const db=open(); try {
    const job=db.prepare("SELECT * FROM jobs WHERE id=? AND user_id=?").get(id,userId);
    if(!job || !workspaceAccess(db,userId,job.workspace_id)) return undefined;
    return {...job,input:parseJson(job.input_json,{}),failureMessage:job.failure_message};
  } finally { db.close(); }
}

export function listJobs(userId:string,workspaceId:string) {
  const db=open(); try {
    requireAccess(db,userId,workspaceId);
    return db.prepare("SELECT * FROM jobs WHERE user_id=? AND workspace_id=? ORDER BY created_at DESC LIMIT 100")
      .all(userId,workspaceId).map((j:any)=>({...j,input:parseJson(j.input_json,{})}));
  } finally { db.close(); }
}

export function claimNextJob(workerId:string, leaseSeconds=60) {
  const db=open(); try {
    db.exec("BEGIN IMMEDIATE");
    const timestamp=now();
    const leaseDuration=Math.max(15,Math.min(300,Math.floor(Number(leaseSeconds)||60)));
    const expired=db.prepare(`SELECT id,user_id,workspace_id,correlation_id,attempt,max_attempts FROM jobs
      WHERE status='running' AND lease_expires_at IS NOT NULL AND lease_expires_at<=?`).all(timestamp);
    for(const stale of expired) {
      const nextStatus=stale.attempt<stale.max_attempts ? "retrying" : "failed";
      const message="The previous worker stopped renewing its execution lease.";
      const recovered=db.prepare(`UPDATE jobs SET status=?,failure_code='WORKER_LEASE_EXPIRED',failure_message=?,
        available_at=?,worker_id=NULL,claim_token=NULL,lease_expires_at=NULL,updated_at=?
        WHERE id=? AND status='running' AND lease_expires_at<=?`)
        .run(nextStatus,message,timestamp,timestamp,stale.id,timestamp);
      if(recovered.changes===1) {
        db.prepare(`INSERT INTO audit_events
          (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?)`).run(randomUUID(),stale.user_id,stale.workspace_id,"job.lease_expired","job",stale.id,
          "failure",stale.correlation_id,JSON.stringify({nextStatus,attempt:stale.attempt}),timestamp);
      }
    }
    const job=db.prepare(`SELECT * FROM jobs
      WHERE status IN ('queued','retrying') AND available_at<=?
      ORDER BY created_at ASC LIMIT 1`).get(timestamp);
    if(!job){db.exec("COMMIT");return undefined;}
    const capability=getCapability(job.capability_id);
    if(job.capability_id!=="IIA-0090" && (!capability || capability.status==="planned")){
      db.prepare(`UPDATE jobs SET status='failed',failure_code='CAPABILITY_UNAVAILABLE',
        failure_message='The capability is no longer registered as executable.',updated_at=?
        WHERE id=? AND status IN ('queued','retrying')`).run(timestamp,job.id);
      db.prepare(`INSERT INTO audit_events
        (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?)`).run(randomUUID(),job.user_id,job.workspace_id,"job.capability_unavailable","job",job.id,
        "denied",job.correlation_id,JSON.stringify({capabilityId:job.capability_id}),timestamp);
      db.exec("COMMIT");
      return undefined;
    }
    if(capability?.requiresActiveEntitlement || job.capability_id==="IIA-0090"){
      if(!hasActiveIiaEntitlement(db,job.user_id)){
        db.prepare(`UPDATE jobs SET status='failed',failure_code='ENTITLEMENT_EXPIRED',
          failure_message='The required IIA subscription expired before this job could execute.',updated_at=?
          WHERE id=? AND status IN ('queued','retrying')`).run(timestamp,job.id);
        db.prepare(`INSERT INTO audit_events
          (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?)`).run(randomUUID(),job.user_id,job.workspace_id,"job.entitlement_expired","job",job.id,
          "denied",job.correlation_id,JSON.stringify({capabilityId:job.capability_id}),timestamp);
        db.exec("COMMIT");
        return undefined;
      }
    }
    const claimToken=randomUUID();
    const leaseExpiresAt=new Date(Date.now()+leaseDuration*1000).toISOString();
    const result=db.prepare(`UPDATE jobs SET status='running',attempt=attempt+1,started_at=?,updated_at=?,
      worker_id=?,claim_token=?,lease_expires_at=?
      WHERE id=? AND status IN ('queued','retrying')`)
      .run(timestamp,timestamp,workerId,claimToken,leaseExpiresAt,job.id);
    if(result.changes!==1){db.exec("ROLLBACK");return undefined;}
    db.prepare(`INSERT INTO audit_events
      (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).run(randomUUID(),job.user_id,job.workspace_id,"job.claimed","job",job.id,"success",
      job.correlation_id,JSON.stringify({workerId}),timestamp);
    db.exec("COMMIT");
    return {...job,status:"running",attempt:job.attempt+1,started_at:timestamp,updated_at:timestamp,
      worker_id:workerId,claim_token:claimToken,lease_expires_at:leaseExpiresAt,input:parseJson(job.input_json,{})};
  } catch(error){try{db.exec("ROLLBACK");}catch{};throw error;} finally{db.close();}
}

export function renewJobLease(jobId:string,userId:string,workerId:string,claimToken:string,leaseSeconds=60) {
  if(!claimToken) return false;
  const db=open(); try {
    const timestamp=now();
    const leaseDuration=Math.max(15,Math.min(300,Math.floor(Number(leaseSeconds)||60)));
    const leaseExpiresAt=new Date(Date.now()+leaseDuration*1000).toISOString();
    const result=db.prepare(`UPDATE jobs SET lease_expires_at=?,updated_at=?
      WHERE id=? AND user_id=? AND status='running' AND worker_id=? AND claim_token=?
      AND lease_expires_at>?`)
      .run(leaseExpiresAt,timestamp,jobId,userId,workerId,claimToken,timestamp);
    return result.changes===1;
  } finally { db.close(); }
}

export function completeJob(jobId:string,userId:string,artifactId:string|undefined,claimToken:string) {
  const db=open(); try {
    db.exec("BEGIN IMMEDIATE");
    const job=db.prepare("SELECT * FROM jobs WHERE id=? AND user_id=?").get(jobId,userId);
    const timestamp=now();
    if(!job || job.status!=="running" || !claimToken || job.claim_token!==claimToken ||
      !job.lease_expires_at || Date.parse(job.lease_expires_at)<=Date.now()){db.exec("ROLLBACK");return undefined;}
    if(artifactId){
      const artifact=db.prepare(`SELECT 1 FROM artifacts WHERE id=? AND user_id=? AND workspace_id=?
        AND job_id=? AND verification_status='verified'`).get(artifactId,userId,job.workspace_id,jobId);
      if(!artifact) throw new Error("Job completion requires a verified artifact belonging to this job and workspace.");
    }
    const updated=db.prepare(`UPDATE jobs SET status='completed',output_artifact_id=?,completed_at=?,updated_at=?,
      worker_id=NULL,claim_token=NULL,lease_expires_at=NULL
      WHERE id=? AND user_id=? AND status='running' AND claim_token=? AND lease_expires_at>?`)
      .run(artifactId||null,timestamp,timestamp,jobId,userId,claimToken,timestamp);
    if(updated.changes!==1){db.exec("ROLLBACK");return undefined;}
    db.prepare("INSERT INTO usage_events (id,user_id,workspace_id,job_id,capability_id,units,unit_type,created_at) VALUES (?,?,?,?,?,1,'job',?)")
      .run(randomUUID(),userId,job.workspace_id,jobId,job.capability_id,timestamp);
    db.prepare("INSERT INTO audit_events (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(randomUUID(),userId,job.workspace_id,"job.completed","job",jobId,"success",job.correlation_id,
        JSON.stringify({artifactId:artifactId||null}),timestamp);
    db.exec("COMMIT");
    return getJob(jobId,userId);
  } catch(error){try{db.exec("ROLLBACK");}catch{};throw error;} finally{db.close();}
}

export function failJob(jobId:string,userId:string,code:string,message:string,retry:boolean,claimToken:string) {
  const db=open(); try {
    db.exec("BEGIN IMMEDIATE");
    const job=db.prepare("SELECT * FROM jobs WHERE id=? AND user_id=?").get(jobId,userId);
    const timestamp=now();
    if(!job || job.status!=="running" || !claimToken || job.claim_token!==claimToken ||
      !job.lease_expires_at || Date.parse(job.lease_expires_at)<=Date.now()){db.exec("ROLLBACK");return undefined;}
    const nextRetry=retry && job.attempt < job.max_attempts;
    const updated=db.prepare(`UPDATE jobs SET status=?,failure_code=?,failure_message=?,available_at=?,updated_at=?,
      worker_id=NULL,claim_token=NULL,lease_expires_at=NULL
      WHERE id=? AND user_id=? AND status='running' AND claim_token=? AND lease_expires_at>?`)
      .run(nextRetry ? "retrying" : "failed",code,message,nextRetry ? new Date(Date.now()+Math.min(300000,2**job.attempt*1000)).toISOString() : timestamp,
        timestamp,jobId,userId,claimToken,timestamp);
    if(updated.changes!==1){db.exec("ROLLBACK");return undefined;}
    db.prepare("INSERT INTO audit_events (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(randomUUID(),userId,job.workspace_id,nextRetry?"job.retry_scheduled":"job.failed","job",jobId,"failure",
        job.correlation_id,JSON.stringify({failureCode:code,retryable:retry,retryScheduled:nextRetry}),timestamp);
    db.exec("COMMIT");
    return getJob(jobId,userId);
  } catch(error){try{db.exec("ROLLBACK");}catch{};throw error;} finally{db.close();}
}

export function recordUsage(input:{userId:string;workspaceId?:string;jobId?:string;capabilityId:string;units:number;unitType:"job"|"token"|"minute"|"file"|"demo"}) {
  const db=open(); try {
    db.prepare("INSERT INTO usage_events (id,user_id,workspace_id,job_id,capability_id,units,unit_type,created_at) VALUES (?,?,?,?,?,?,?,?)")
      .run(randomUUID(),input.userId,input.workspaceId||null,input.jobId||null,input.capabilityId,input.units,input.unitType,now());
  } finally{db.close();}
}

export function recordAudit(input:{actorUserId?:string;workspaceId?:string;action:string;resourceType:string;resourceId:string;outcome:"success"|"denied"|"failure";correlationId?:string;metadata?:Record<string,string|number|boolean|null>}) {
  const db=open(); try {
    db.prepare("INSERT INTO audit_events (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(randomUUID(),input.actorUserId||null,input.workspaceId||null,input.action,input.resourceType,input.resourceId,input.outcome,
        input.correlationId||randomUUID(),input.metadata?JSON.stringify(input.metadata):null,now());
  } finally{db.close();}
}

export function approveJob(jobId:string,userId:string,approved:boolean) {
  const db=open(); try {
    db.exec("BEGIN IMMEDIATE");
    const job=db.prepare("SELECT * FROM jobs WHERE id=? AND user_id=?").get(jobId,userId);
    if(!job || !workspaceAccess(db,userId,job.workspace_id)){db.exec("ROLLBACK");return undefined;}
    if(job.status!=="waiting_approval"){db.exec("ROLLBACK");throw new Error("Job is not waiting for approval.");}
    if(approved){
      const capability=getCapability(job.capability_id);
      if(capability?.requiresActiveEntitlement || job.capability_id==="IIA-0090"){
        if(!hasActiveIiaEntitlement(db,userId)){
          db.exec("ROLLBACK");
          throw new Error("An active IIA subscription is required before approving this job.");
        }
      }
    }
    const next=approved?"queued":"cancelled";
    const timestamp=now();
    const updated=db.prepare("UPDATE jobs SET status=?,available_at=?,updated_at=? WHERE id=? AND user_id=? AND status='waiting_approval'")
      .run(next,timestamp,timestamp,jobId,userId);
    if(updated.changes!==1){db.exec("ROLLBACK");throw new Error("Job approval state changed; reload and try again.");}
    db.prepare("INSERT INTO audit_events (id,actor_user_id,workspace_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(randomUUID(),userId,job.workspace_id,approved?"job.approved":"job.rejected","job",jobId,"success",
        job.correlation_id,JSON.stringify({approved}),timestamp);
    db.exec("COMMIT");
    return getJob(jobId,userId);
  } catch(error){try{db.exec("ROLLBACK");}catch{};throw error;} finally{db.close();}
}
