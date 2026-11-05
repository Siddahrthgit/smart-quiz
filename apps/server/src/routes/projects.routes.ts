import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createProject, getProjectForUser, listProjectsForUser, updateProjectForUser, userHasWorkspaceAccess, userCanWriteWorkspace } from "../data/store";

const router = Router();
router.use(requireAuth);
function userId(req: any): string | undefined { return typeof req.user?.id === "string" ? req.user.id : undefined; }

router.get("/", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const space = typeof req.query.space === "string" ? req.query.space : undefined;
  const workspaceId = typeof req.query.workspaceId === "string" ? req.query.workspaceId : undefined;
  if (space && !["business", "learn", "workplace"].includes(space)) return res.status(400).json({ message: "Invalid project space." });
  if (workspaceId && !userHasWorkspaceAccess(id, workspaceId)) return res.status(403).json({ message: "Workspace access denied." });
  return res.json({ projects: listProjectsForUser(id, space as any, workspaceId) });
});
router.post("/", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  const space = body.space;
  if (!["business", "learn", "workplace"].includes(space)) return res.status(400).json({ message: "Choose Business, Learn or Workplace." });
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : id;
  if (!userCanWriteWorkspace(id, workspaceId)) return res.status(403).json({ message: "Workspace write access denied." });
  const project = createProject({ ownerUserId: id, workspaceId, space, name: typeof body.name === "string" ? body.name : "", description: typeof body.description === "string" ? body.description : "" });
  if (!project) return res.status(400).json({ message: "A project name is required." });
  return res.status(201).json({ project });
});
router.patch("/:id", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const existing = getProjectForUser(req.params.id, id);
  if (!existing) return res.status(404).json({ message: "Project not found." });
  if (!userCanWriteWorkspace(id, existing.workspaceId)) return res.status(403).json({ message: "Workspace write access denied." });
  const body = req.body ?? {};
  const project = updateProjectForUser(req.params.id, id, { name: typeof body.name === "string" ? body.name : undefined, description: typeof body.description === "string" ? body.description : undefined, archived: typeof body.archived === "boolean" ? body.archived : undefined });
  return res.json({ project });
});
export default router;
