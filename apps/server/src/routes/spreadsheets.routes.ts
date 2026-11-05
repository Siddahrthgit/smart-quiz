import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
  createSpreadsheet,
  deleteSpreadsheet,
  duplicateSpreadsheet,
  getSpreadsheetByIdForUser,
  getSpreadsheetVersions,
  listSpreadsheetsForUser,
  renameSpreadsheet,
  restoreSpreadsheetVersion,
  updateSpreadsheetRecord,
  userHasWorkspaceAccess,
  userCanWriteWorkspace,
} from "../data/store";

const router = Router();

function userFromRequest(req: any) {
  const payload = req.user;
  if (!payload || typeof payload !== "object" || typeof (payload as { id?: string }).id !== "string") {
    return null;
  }
  return payload as { id: string };
}

router.use(requireAuth);

router.get("/", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const workspaceId = typeof req.query.workspaceId === "string" ? req.query.workspaceId : undefined;
  return res.json(listSpreadsheetsForUser(user.id, workspaceId));
});

router.post("/", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  const name = typeof body.name === "string" ? body.name : "Untitled spreadsheet";
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : user.id;
  if (!userHasWorkspaceAccess(user.id, workspaceId)) {
    return res.status(403).json({ message: "You do not have access to this workspace." });
  }
  const sheets = Array.isArray(body.sheets) ? body.sheets : [{ id: "sheet-1", name: "Sheet1", rows: [["", ""]] }];
  const created = createSpreadsheet({ name, ownerUserId: user.id, workspaceId, sheets });
  return res.status(201).json(created);
});

router.get("/:spreadsheetId", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const spreadsheet = getSpreadsheetByIdForUser(req.params.spreadsheetId, user.id);
  if (!spreadsheet) return res.status(404).json({ message: "Spreadsheet not found" });
  return res.json(spreadsheet);
});

router.patch("/:spreadsheetId", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const spreadsheet = getSpreadsheetByIdForUser(req.params.spreadsheetId, user.id);
  if (!spreadsheet) return res.status(404).json({ message: "Spreadsheet not found" });
  if (!userCanWriteWorkspace(user.id, spreadsheet.workspaceId)) return res.status(403).json({ message: "Viewer access is read-only." });
  const workspaceId = typeof req.body?.workspaceId === "string" ? req.body.workspaceId : spreadsheet.workspaceId;
  if (!userHasWorkspaceAccess(user.id, workspaceId)) {
    return res.status(403).json({ message: "You do not have access to this workspace." });
  }
  const updated = updateSpreadsheetRecord(req.params.spreadsheetId, user.id, {
    name: typeof req.body?.name === "string" ? req.body.name : undefined,
    workspaceId,
    sheets: Array.isArray(req.body?.sheets) ? req.body.sheets : undefined,
  });
  if (!updated) return res.status(404).json({ message: "Spreadsheet not found" });
  return res.json(updated);
});

router.post("/:spreadsheetId/duplicate", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const duplicated = duplicateSpreadsheet(req.params.spreadsheetId, user.id);
  if (!duplicated) return res.status(404).json({ message: "Spreadsheet not found" });
  return res.status(201).json(duplicated);
});

router.post("/:spreadsheetId/rename", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const nextName = typeof req.body?.name === "string" ? req.body.name : "";
  const renamed = renameSpreadsheet(req.params.spreadsheetId, user.id, nextName);
  if (!renamed) return res.status(404).json({ message: "Spreadsheet not found" });
  return res.json(renamed);
});

router.get("/:spreadsheetId/versions", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  return res.json(getSpreadsheetVersions(req.params.spreadsheetId, user.id));
});

router.post("/:spreadsheetId/restore", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const versionId = typeof req.body?.versionId === "string" ? req.body.versionId : "";
  const restored = restoreSpreadsheetVersion(req.params.spreadsheetId, user.id, versionId);
  if (!restored) return res.status(404).json({ message: "Spreadsheet or version not found" });
  return res.json(restored);
});

router.delete("/:spreadsheetId", (req, res) => {
  const user = userFromRequest(req);
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  const removed = deleteSpreadsheet(req.params.spreadsheetId, user.id);
  if (!removed) return res.status(404).json({ message: "Spreadsheet not found" });
  return res.json({ ok: true, deleted: true });
});

export default router;
