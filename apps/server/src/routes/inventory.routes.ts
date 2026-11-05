import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
  createInventoryItem,
  deleteInventoryItem,
  getInventoryItemForUser,
  listInventoryForUser,
  updateInventoryItem,
  userHasWorkspaceAccess,
  userCanWriteWorkspace,
} from "../data/store";

const router = Router();
router.use(requireAuth);

function userId(req: any): string | undefined {
  return typeof req.user?.id === "string" ? req.user.id : undefined;
}

function numberOrUndefined(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

router.get("/", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const workspaceId = typeof req.query.workspaceId === "string" ? req.query.workspaceId : undefined;
  if (workspaceId && !userHasWorkspaceAccess(id, workspaceId)) {
    return res.status(403).json({ message: "Workspace access denied." });
  }
  return res.json({ items: listInventoryForUser(id, workspaceId) });
});

router.post("/", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : id;
  if (!userCanWriteWorkspace(id, workspaceId)) {
    return res.status(403).json({ message: "Workspace write access denied." });
  }
  const item = createInventoryItem({
    workspaceId, userId: id,
    sku: typeof body.sku === "string" ? body.sku : undefined,
    name: typeof body.name === "string" ? body.name : "",
    description: typeof body.description === "string" ? body.description : undefined,
    quantity: numberOrUndefined(body.quantity),
    unit: typeof body.unit === "string" ? body.unit : undefined,
    reorderLevel: numberOrUndefined(body.reorderLevel),
    cost: numberOrUndefined(body.cost),
    price: numberOrUndefined(body.price),
  });
  if (!item) return res.status(400).json({ message: "A valid inventory item name is required." });
  return res.status(201).json({ item });
});

router.patch("/:id", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const existing = getInventoryItemForUser(req.params.id, id);
  if (!existing) return res.status(404).json({ message: "Inventory item not found." });
  if (!userCanWriteWorkspace(id, existing.workspaceId)) {
    return res.status(403).json({ message: "Workspace write access denied." });
  }
  const body = req.body ?? {};
  const item = updateInventoryItem(req.params.id, id, {
    sku: typeof body.sku === "string" ? body.sku : undefined,
    name: typeof body.name === "string" ? body.name : undefined,
    description: typeof body.description === "string" ? body.description : undefined,
    quantity: numberOrUndefined(body.quantity),
    unit: typeof body.unit === "string" ? body.unit : undefined,
    reorderLevel: numberOrUndefined(body.reorderLevel),
    cost: numberOrUndefined(body.cost),
    price: numberOrUndefined(body.price),
  });
  return res.json({ item });
});

router.delete("/:id", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const existing = getInventoryItemForUser(req.params.id, id);
  if (!existing) return res.status(404).json({ message: "Inventory item not found." });
  if (!userHasWorkspaceAccess(id, existing.workspaceId)) {
    return res.status(403).json({ message: "Workspace access denied." });
  }
  if (!deleteInventoryItem(req.params.id, id)) {
    return res.status(403).json({ message: "Only the workspace owner can delete inventory items." });
  }
  return res.status(204).send();
});

export default router;
