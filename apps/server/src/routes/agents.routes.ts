import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { requireActiveIIAEntitlement } from "../middleware/entitlement.middleware";
import { assignIiaRoles, isIiaTaskType, IIA_ROLES } from "../agents/role-registry";
import { createJob, getJob, getProject } from "../data/architecture.runtime";
import { listIiaWorkflowSteps } from "../agents/role-workflow";

const router = Router();

router.get("/roles", (_req, res) => res.json({
  count: IIA_ROLES.length,
  roles: IIA_ROLES,
  permissions: {
    automatic: ["inspect", "diagnose", "run_tests"],
    branchScoped: ["propose_changes", "edit_branch", "create_pull_request"],
    approvalRequired: ["merge", "production_deploy", "database_migration", "manage_secrets"],
  },
}));

router.post("/assign", requireAuth, (req, res) => {
  const taskType = req.body?.taskType;
  if (!isIiaTaskType(taskType)) return res.status(400).json({
    message: "Provide a supported taskType.",
    allowedTaskTypes: ["general", "audit", "backend", "frontend", "ci", "deployment", "security", "database", "testing", "release", "agent-research"],
  });
  const task = typeof req.body?.task === "string" ? req.body.task.trim() : "";
  if (!task || task.length > 4000) return res.status(400).json({
    message: "Provide a task description between 1 and 4,000 characters.",
  });
  return res.status(200).json({ task, ...assignIiaRoles(taskType) });
});

/**
 * Submit a durable, Gemini-only specialist workflow into the existing SQLite job queue.
 * This workflow cannot mutate repositories or invoke privileged tools.
 */
router.post("/workflows", requireAuth, (req, res) => {
  const userId = (req as any).user?.id as string | undefined;
  const projectId = typeof req.body?.projectId === "string" ? req.body.projectId.trim() : "";
  const taskType = req.body?.taskType;
  const task = typeof req.body?.task === "string" ? req.body.task.trim() : "";
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  if (!projectId) return res.status(400).json({ message: "projectId is required." });
  if (!isIiaTaskType(taskType)) return res.status(400).json({ message: "A supported taskType is required." });
  if (!task || task.length > 4000) return res.status(400).json({ message: "task must be 1 to 4,000 characters." });
  const project = getProject(projectId,userId);
  if (!project) return res.status(404).json({ message: "Project not found." });
  return requireActiveIIAEntitlement(req,res,() => {
    try {
      const assignment = assignIiaRoles(taskType);
      const job = createJob({
        userId,
        workspaceId: project.workspace_id,
        projectId: project.id,
        capabilityId: "IIA-0090",
        input: {
          message: task,
          agentWorkflow: { taskType, roleIds: assignment.roles.map((role) => role.id) },
        },
        maxAttempts: 2,
        requiresApproval: false,
      });
      return res.status(202).json({
        job,
        assignment: { ...assignment, executionMode: "gemini_role_workflow_with_independent_qa" },
        statusUrl: `/api/projects/jobs/${job.id}`,
        stepsUrl: `/api/agents/workflows/${job.id}/steps`,
      });
    } catch (error) {
      return res.status(400).json({ message: error instanceof Error ? error.message : "Unable to queue agent workflow." });
    }
  });
});

router.get("/workflows/:jobId/steps", requireAuth, (req, res) => {
  const userId = (req as any).user?.id as string | undefined;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const job = getJob(req.params.jobId,userId);
  if (!job || job.capability_id !== "IIA-0090") return res.status(404).json({ message: "Agent workflow not found." });
  try {
    return res.json({ jobId: job.id, status: job.status, steps: listIiaWorkflowSteps(job.id) });
  } catch (error) {
    return res.status(503).json({ message: error instanceof Error ? error.message : "Workflow steps are unavailable." });
  }
});

export default router;
