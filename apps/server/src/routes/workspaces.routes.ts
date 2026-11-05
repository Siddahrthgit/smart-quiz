import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
  addWorkspaceMember,
  listWorkspaceMembers,
  listWorkspacesForUser,
  removeWorkspaceMember,
  userCanManageWorkspace,
  userHasWorkspaceAccess,
} from "../data/store";

const router = Router();
router.use(requireAuth);

function authenticatedUserId(req: any): string | undefined {
  return typeof req.user?.id === "string" ? req.user.id : undefined;
}

router.get("/", (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  return res.json({ workspaces: listWorkspacesForUser(userId) });
});

router.get("/:workspaceId/members", (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  if (!userHasWorkspaceAccess(userId, req.params.workspaceId)) {
    return res.status(403).json({ message: "Workspace access denied." });
  }
  return res.json({ members: listWorkspaceMembers(req.params.workspaceId) });
});

/**
 * Adds an already registered account to a workspace. Email delivery/invitation
 * tokens are intentionally not implied by this endpoint.
 */
router.post("/:workspaceId/members", (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  if (!userCanManageWorkspace(userId, req.params.workspaceId)) {
    return res.status(403).json({ message: "Only the workspace owner can manage members." });
  }
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  const role = req.body?.role;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["editor", "viewer"].includes(role)) {
    return res.status(400).json({ message: "Provide a valid registered-account email and role (editor or viewer)." });
  }
  const result = addWorkspaceMember(userId, req.params.workspaceId, email, role);
  if ("error" in result) {
    if (result.error === "user_not_found") return res.status(404).json({ message: "The account must sign up before it can be added." });
    if (result.error === "already_member") return res.status(409).json({ message: "This account is already a workspace member." });
    return res.status(403).json({ message: "Workspace membership change denied." });
  }
  return res.status(201).json({ member: result.membership });
});

router.delete("/:workspaceId/members/:memberUserId", (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const result = removeWorkspaceMember(userId, req.params.workspaceId, req.params.memberUserId);
  if (result === "forbidden") return res.status(403).json({ message: "Only the workspace owner can manage members." });
  if (result === "not_found") return res.status(404).json({ message: "Workspace member not found." });
  if (result === "owner_protected") return res.status(409).json({ message: "The workspace owner cannot be removed." });
  return res.status(204).end();
});

export default router;
