import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createSchedule, getSchedule, listSchedules, updateSchedule } from "../data/scheduler.runtime";

const router = Router();
router.use(requireAuth);

const uid = (req: any) => req.user?.id as string | undefined;
const wid = (req: any) =>
  typeof req.body?.workspaceId === "string"
    ? req.body.workspaceId
    : typeof req.query.workspaceId === "string"
      ? req.query.workspaceId
      : undefined;

router.post("/", (req, res) => {
  const userId = uid(req);
  const workspaceId = wid(req);
  if (!userId || !workspaceId) return res.status(400).json({ message: "workspaceId is required." });

  const approval = req.body?.requiresApproval;
  if (approval !== undefined && typeof approval !== "boolean") {
    return res.status(400).json({ message: "requiresApproval must be a boolean when provided." });
  }

  try {
    return res.status(201).json(
      createSchedule({
        userId,
        workspaceId,
        projectId: req.body?.projectId,
        name: String(req.body?.name || ""),
        kind: req.body?.kind,
        runAt: req.body?.runAt,
        intervalMinutes: req.body?.intervalMinutes,
        capabilityId: String(req.body?.capabilityId || ""),
        jobInput: req.body?.jobInput,
        requiresApproval: approval,
      }),
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Schedule creation failed.";
    const status = /access denied|subscription|not executable|unknown capability/i.test(message) ? 403 : 400;
    return res.status(status).json({ message });
  }
});

router.get("/", (req, res) => {
  const userId = uid(req);
  const workspaceId = wid(req);
  if (!userId || !workspaceId) return res.status(400).json({ message: "workspaceId is required." });
  try {
    return res.json(listSchedules(userId, workspaceId));
  } catch (e) {
    return res.status(403).json({ message: e instanceof Error ? e.message : "Access denied." });
  }
});

router.get("/:id", (req, res) => {
  const userId = uid(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const item = getSchedule(req.params.id, userId);
  return item ? res.json(item) : res.status(404).json({ message: "Schedule not found." });
});

router.patch("/:id", (req, res) => {
  const userId = uid(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  try {
    return res.json(
      updateSchedule(req.params.id, userId, {
        name: req.body?.name,
        status: req.body?.status,
        runAt: req.body?.runAt,
        intervalMinutes: req.body?.intervalMinutes,
        jobInput: req.body?.jobInput,
      }) || { message: "Schedule not found." },
    );
  } catch (e) {
    return res.status(400).json({ message: e instanceof Error ? e.message : "Schedule update failed." });
  }
});

export default router;
