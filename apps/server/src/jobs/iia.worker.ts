import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { claimNextJob, completeJob, createArtifact, failJob, renewJobLease, verifyArtifact } from "../data/architecture.runtime";
import { generateGeminiText } from "../services/gemini.service";
import { buildBookPrompt, buildEngineeringPrompt, buildSpecialistPrompt, validateCapabilityInput } from "../capabilities/executor";
import { claimDueSchedules } from "../data/scheduler.runtime";
import { executeIiaRoleWorkflow } from "../agents/role-workflow";
import { publishDuePosts } from "../services/social-autopilot.service";

const workerId = `iia-worker-${process.pid}`;
let running = false;

function outputDir() {
  const root = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
  const dir = path.join(root, "job-artifacts");
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
}

async function execute(job: any) {
  const leaseSeconds=Math.max(15,Math.min(300,Math.floor(Number(process.env.IIA_JOB_LEASE_SECONDS||60)||60)));
  let leaseLost=false;
  const heartbeat=setInterval(()=>{
    try {
      if(!renewJobLease(job.id,job.user_id,workerId,job.claim_token,leaseSeconds)) leaseLost=true;
    } catch(error) {
      leaseLost=true;
      console.error("IIA job lease renewal failed",error instanceof Error?error.message:"unknown error");
    }
  },Math.max(5000,Math.floor(leaseSeconds*1000/3)));
  heartbeat.unref?.();

  try {
    if (!["IIA-0001", "IIA-0012", "IIA-0013", "IIA-0014", "IIA-0015", "IIA-0016", "IIA-0017", "IIA-0018", "IIA-0019", "IIA-0020", "IIA-0090"].includes(job.capability_id)) {
      failJob(job.id, job.user_id, "CAPABILITY_UNAVAILABLE", "The requested capability has no worker handler.", false, job.claim_token);
      return;
    }

    const input = job.input || {};
    const contextText = Array.isArray(input.projectContext) ? input.projectContext.map((x:any) => `[${x.kind}] ${x.title}: ${x.content}`).join("\n") : "";
    let prompt = contextText ? `Project context:\n${contextText}\n\nUser task:\n${String(input.message || "")}` : String(input.message || "");
    const validated = validateCapabilityInput(input);
    if (job.capability_id === "IIA-0012") prompt = buildBookPrompt(validated);
    if (job.capability_id === "IIA-0013") prompt = buildEngineeringPrompt(validated, "boq");
    if (job.capability_id === "IIA-0014") prompt = buildEngineeringPrompt(validated, "qaqc");
    if (job.capability_id === "IIA-0015") prompt = buildEngineeringPrompt(validated, "report");
    if (["IIA-0016", "IIA-0017", "IIA-0018", "IIA-0019", "IIA-0020"].includes(job.capability_id)) {
      prompt = buildSpecialistPrompt(validated, job.capability_id);
    }
    const result = job.capability_id === "IIA-0090"
      ? await executeIiaRoleWorkflow(job)
      : await generateGeminiText(prompt);
    if(leaseLost || !renewJobLease(job.id,job.user_id,workerId,job.claim_token,leaseSeconds)) {
      leaseLost=true;
      return;
    }
    const body = JSON.stringify(result, null, 2);
    const hash = createHash("sha256").update(body).digest("hex");
    const file = path.join(outputDir(), `${job.id}-${job.claim_token}.json`);
    fs.writeFileSync(file, body, { mode: 0o600 });

    const artifact = createArtifact({
      userId: job.user_id,
      workspaceId: job.workspace_id,
      projectId: job.project_id || undefined,
      jobId: job.id,
      jobClaimToken: job.claim_token,
      kind: "ai-result",
      name: `${job.capability_id}-${job.id}.json`,
      mimeType: "application/json",
      storagePath: file,
      contentSha256: hash,
      sizeBytes: Buffer.byteLength(body),
    });
    const verified = verifyArtifact(artifact.id, job.user_id, "verified", job.claim_token);
    if (!verified || leaseLost) throw new Error("Artifact verification failed or job lease was lost.");
    const completed = completeJob(job.id, job.user_id, artifact.id, job.claim_token);
    if (!completed || completed.status !== "completed") throw new Error("Job state changed before completion.");
  } catch (error) {
    if(!leaseLost) {
      const retryable = error instanceof Error && /Gemini|temporarily|quota|rate limit|could not be reached/i.test(error.message);
      failJob(job.id, job.user_id, retryable ? "PROVIDER_RETRYABLE" : "EXECUTION_FAILED",
        error instanceof Error ? error.message.slice(0, 500) : "Execution failed.", retryable, job.claim_token);
    }
  } finally {
    clearInterval(heartbeat);
  }
}

async function tickSchedules() {
  try { claimDueSchedules(10); } catch (error) { console.error("IIA schedule tick failed", error instanceof Error ? error.message : "unknown error"); }
  try { await publishDuePosts(); } catch (error) { console.error("Social autopilot tick failed", error instanceof Error ? error.message : "unknown error"); }
}

async function tick() {
  if (running) return;
  running = true;
  try {
    const job = claimNextJob(workerId);
    if (job) await execute(job);
  } catch (error) {
    console.error("IIA durable worker tick failed", error instanceof Error ? error.message : "unknown error");
  } finally {
    running = false;
  }
}

export function startIiaWorker() {
  if (process.env.NODE_ENV === "test" || process.env.IIA_WORKER_DISABLED === "true" || (process.env.IIA_DATA_BACKEND || "json").trim().toLowerCase() !== "sqlite") return;
  const intervalMs = Math.max(500, Math.min(Number(process.env.IIA_WORKER_INTERVAL_MS || 1500), 10000));
  tickSchedules();
  void tick();
  const timer = setInterval(() => { void tickSchedules(); void tick(); }, intervalMs);
  timer.unref?.();
}
