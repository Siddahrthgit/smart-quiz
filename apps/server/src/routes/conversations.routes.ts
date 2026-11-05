import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { appendDiaMessages, createDiaConversation, deleteDiaConversationForUser, getDiaConversationForUser, listDiaConversationsForUser, userHasWorkspaceAccess } from "../data/store";

const router = Router();
router.use(requireAuth);
function userId(req: any): string | undefined { return typeof req.user?.id === "string" ? req.user.id : undefined; }
router.get("/", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const workspaceId = typeof req.query.workspaceId === "string" ? req.query.workspaceId : undefined;
  if (workspaceId && !userHasWorkspaceAccess(id, workspaceId)) return res.status(403).json({ message: "Workspace access denied." });
  return res.json({ conversations: listDiaConversationsForUser(id, workspaceId) });
});
router.post("/", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  const space = body.space || "general";
  if (!["general", "business", "learn", "workplace"].includes(space)) return res.status(400).json({ message: "Invalid conversation space." });
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : id;
  if (!userHasWorkspaceAccess(id, workspaceId)) return res.status(403).json({ message: "Workspace access denied." });
  const conversation = createDiaConversation({ ownerUserId: id, workspaceId, space, projectId: typeof body.projectId === "string" ? body.projectId : undefined, title: typeof body.title === "string" ? body.title : undefined });
  if (!conversation) return res.status(400).json({ message: "Could not create conversation. Check the project and workspace." });
  return res.status(201).json({ conversation });
});
router.get("/:id", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const conversation = getDiaConversationForUser(req.params.id, id);
  if (!conversation) return res.status(404).json({ message: "Conversation not found." });
  return res.json({ conversation });
});
router.post("/:id/messages", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  if (!["user", "assistant"].includes(body.role) || typeof body.content !== "string" || !body.content.trim() || body.content.length > 8000) return res.status(400).json({ message: "A valid role and message under 8,000 characters are required." });
  const conversation = appendDiaMessages(req.params.id, id, [{ id: require("node:crypto").randomUUID(), role: body.role, content: body.content.trim(), createdAt: new Date().toISOString(), sources: Array.isArray(body.sources) ? body.sources.filter((s: any) => typeof s?.url === "string" && /^https?:\/\//i.test(s.url)).slice(0,8) : undefined }]);
  if (!conversation) return res.status(404).json({ message: "Conversation not found or message limit reached." });
  return res.status(201).json({ conversation });
});
router.delete("/:id", (req, res) => {
  const id = userId(req); if (!id) return res.status(401).json({ message: "Unauthorized" });
  if (!deleteDiaConversationForUser(req.params.id, id)) return res.status(404).json({ message: "Conversation not found." });
  return res.status(204).end();
});
export default router;
