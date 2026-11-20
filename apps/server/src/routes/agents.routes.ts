import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { assignIiaRoles, isIiaTaskType, IIA_ROLES } from "../agents/role-registry";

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
    allowedTaskTypes: ["general", "audit", "backend", "frontend", "ci", "deployment", "security", "database", "testing", "release"],
  });
  const task = typeof req.body?.task === "string" ? req.body.task.trim() : "";
  if (!task || task.length > 4000) return res.status(400).json({
    message: "Provide a task description between 1 and 4,000 characters.",
  });
  return res.status(200).json({ task, ...assignIiaRoles(taskType) });
});

export default router;
