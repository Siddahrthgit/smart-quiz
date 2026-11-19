import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { claimNextJob, completeJob, createArtifact, failJob, recordAudit, recordUsage, verifyArtifact } from "../data/architecture.runtime";
import { generateGeminiText } from "../services/gemini.service";

const workerId = `iia-worker-${process.pid}`;
let running = false;

function outputDir() {
  const root = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
  const dir = path.join(root, "job-artifacts");
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
}

async function execute(job: any) {
  if (!["IIA-0001", "IIA-0012"].includes(job.capability_id)) {
    failJob(job.id, job.user_id, "CAPABILITY_UNAVAILABLE", "The requested capability has no worker handler.", false);
    return;
  }

  try {
    const input = job.input || {};
    let prompt = String(input.message || "");
    if (job.capability_id === "IIA-0012") {
      const spec = input.bookSpec || {};
      const chapters = Math.max(1, Math.min(Number(spec.chapterCount || 8), 8));
      const maxWords = Math.max(300, Math.min(Number(spec.maxWords || 1500), 1800));
      prompt = [
        "You are the IIA Book Production Agent.",
        "Create a concise short-form manuscript draft, not a full-length commercial publication or a mere outline.",
        "Return Markdown only. Do not fabricate bibliography entries or claim professional certification.",
        `Title: ${String(spec.title || "Untitled Book")}`,
        `Audience: ${String(spec.audience || "general readers")}`,
        `Language: ${String(spec.language || "English")}`,
        `Chapter count: ${chapters}`,
        `Style: ${String(spec.style || "clear, practical, structured")}`,
        `Requirements: ${String(spec.requirements || input.message || "")}`,
        `Maximum manuscript words: ${maxWords}`,
        "Include a title page, contents, introduction, numbered short chapters, practical examples where appropriate, and a conclusion. Add a bibliography only when reading material is provided.",
        "Stay within the requested word limit and model output capacity. Clearly label assumptions and limitations. Keep terminology consistent. If a full-length book is needed, state that chapter-by-chapter production is a separate next stage."
      ].join("\n");
    }
    const result = await generateGeminiText(prompt);
    const body = JSON.stringify(result, null, 2);
    const hash = createHash("sha256").update(body).digest("hex");
    const file = path.join(outputDir(), `${job.id}.json`);
    fs.writeFileSync(file, body, { mode: 0o600 });

    const artifact = createArtifact({
      userId: job.user_id,
      workspaceId: job.workspace_id,
      projectId: job.project_id || undefined,
      jobId: job.id,
      kind: "ai-result",
      name: `${job.capability_id}-${job.id}.json`,
      mimeType: "application/json",
      storagePath: file,
      contentSha256: hash,
      sizeBytes: Buffer.byteLength(body),
    });
    const verified = verifyArtifact(artifact.id, job.user_id, "verified");
    if (!verified) throw new Error("Artifact verification failed.");
    completeJob(job.id, job.user_id, artifact.id);
    recordUsage({ userId: job.user_id, workspaceId: job.workspace_id, jobId: job.id, capabilityId: job.capability_id, units: 1, unitType: "job" });
    recordAudit({
      actorUserId: job.user_id,
      workspaceId: job.workspace_id,
      action: "job.completed",
      resourceType: "job",
      resourceId: job.id,
      outcome: "success",
      correlationId: job.correlation_id,
      metadata: { artifactId: artifact.id },
    });
  } catch (error) {
    const retryable = error instanceof Error && /Gemini|temporarily|quota|rate limit|could not be reached/i.test(error.message);
    failJob(job.id, job.user_id, retryable ? "PROVIDER_RETRYABLE" : "EXECUTION_FAILED",
      error instanceof Error ? error.message.slice(0, 500) : "Execution failed.", retryable);
    recordAudit({
      actorUserId: job.user_id,
      workspaceId: job.workspace_id,
      action: "job.failed",
      resourceType: "job",
      resourceId: job.id,
      outcome: "failure",
      correlationId: job.correlation_id,
    });
  }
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
  void tick();
  const timer = setInterval(() => { void tick(); }, intervalMs);
  timer.unref?.();
}
