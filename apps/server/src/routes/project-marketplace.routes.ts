import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { userCanWriteWorkspace } from "../data/store";
import {
  createCustomProjectRequest, getCustomProjectRequest, listCustomProjectRequests,
  listMarketplaceCategories, listPublishedProducts, getPublishedProductBySlug,
} from "../services/project-marketplace.repository";

const router = Router();
const customRequestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: "draft-8",
  legacyHeaders: false, message: { message: "Too many project requests. Please try again later." },
});
function authenticatedUserId(req: any): string | undefined {
  return typeof req.user?.id === "string" ? req.user.id : undefined;
}
function isValidIsoDate(value: string): boolean {\n  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;\n  const [year, month, day] = value.split("-").map(Number);\n  const date = new Date(Date.UTC(year, month - 1, day));\n  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;\n}\nfunction stringArray(value: unknown, maxItems = 20): string[] | undefined {
  if (!Array.isArray(value) || value.length > maxItems || value.some((item) => typeof item !== "string" || !item.trim() || item.length > 120)) return undefined;
  return value.map((item: string) => item.trim());
}

// Public discovery returns published products only; no source-file URLs or private manifests.
router.get("/categories", (_req, res) => res.json({ categories: listMarketplaceCategories() }));
router.get("/projects", (req, res) => {
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? "20"), 10) || 20));
  const offset = Math.max(0, Number.parseInt(String(req.query.offset ?? "0"), 10) || 0);
  const category = typeof req.query.category === "string" ? req.query.category.slice(0, 80) : undefined;
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : undefined;
  return res.json(listPublishedProducts({ category, search, limit, offset }));
});
router.get("/projects/:slug", (req, res) => {
  const product = getPublishedProductBySlug(req.params.slug);
  if (!product) return res.status(404).json({ message: "Published project not found." });
  let manifest: unknown = {};
  try { manifest = JSON.parse(String(product.manifestJson ?? "{}")); } catch { manifest = {}; }
  return res.json({ project: { id: product.id, slug: product.slug, title: product.title,
    summary: product.summary, priceMinor: product.priceMinor, currency: product.currency,
    category: product.category, categoryLabel: product.categoryLabel, version: product.version,
    changeSummary: product.changeSummary, validationStatus: product.validationStatus,
    previewManifest: manifest } });
});

// Payment is deliberately unavailable until a supported merchant/provider and webhook
// verification are configured. Never create a local entitlement from a client assertion.
router.post("/projects/:id/purchase", requireAuth, (_req, res) => res.status(503).json({
  message: "Marketplace checkout is not enabled yet. No purchase or project access has been created.",
  paymentStatus: "not_configured",
}));

router.post("/custom-requests", requireAuth, customRequestLimiter, (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const field = typeof body.field === "string" ? body.field.trim() : "";
  const brief = typeof body.brief === "string" ? body.brief.trim() : "";
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : userId;
  if (!userCanWriteWorkspace(userId, workspaceId)) return res.status(403).json({ message: "Workspace write access denied." });
  if (!title || title.length > 140 || !field || field.length > 100 || !brief || brief.length > 8000) {
    return res.status(400).json({ message: "Provide a title (1–140 characters), field (1–100 characters), and project brief (1–8,000 characters)." });
  }
  const categoryId = typeof body.categoryId === "string" ? body.categoryId : undefined;
  if (categoryId && !listMarketplaceCategories().some((category) => category.id === categoryId)) {
    return res.status(400).json({ message: "Choose a valid category or omit it for a customer-defined field." });
  }
  const deliverables = body.deliverables === undefined ? [] : stringArray(body.deliverables);
  const preferredFormats = body.preferredFormats === undefined ? [] : stringArray(body.preferredFormats);
  if (!deliverables || !preferredFormats) return res.status(400).json({ message: "Deliverables and preferredFormats must be arrays of up to 20 short text values." });
  const budgetMinor = body.budgetMinor === undefined || body.budgetMinor === null ? undefined : body.budgetMinor;
  if (budgetMinor !== undefined && (!Number.isSafeInteger(budgetMinor) || budgetMinor < 0)) return res.status(400).json({ message: "budgetMinor must be a non-negative integer in the smallest currency unit." });
  const budgetCurrency = typeof body.budgetCurrency === "string" ? body.budgetCurrency.toUpperCase() : "NPR";
  if (!/^[A-Z]{3}$/.test(budgetCurrency)) return res.status(400).json({ message: "budgetCurrency must be a three-letter ISO currency code." });
  const targetDate = typeof body.targetDate === "string" ? body.targetDate : undefined;
  if (targetDate && (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate) || Number.isNaN(Date.parse(targetDate)))) return res.status(400).json({ message: "targetDate must use YYYY-MM-DD." });
  const constraints = body.constraints && typeof body.constraints === "object" && !Array.isArray(body.constraints) ? body.constraints : {};
  if (JSON.stringify(constraints).length > 4000) return res.status(400).json({ message: "Project constraints are too large." });
  const request = createCustomProjectRequest({
    requesterUserId: userId, workspaceId, title, field, categoryId, brief,
    intendedUse: typeof body.intendedUse === "string" ? body.intendedUse.trim().slice(0, 1000) : "",
    constraints, deliverables, preferredFormats, budgetMinor, budgetCurrency, targetDate,
  });
  return res.status(201).json({ request, notice: "Request submitted for feasibility review. This is not an acceptance, quote, or commitment to deliver." });
});

router.get("/custom-requests", requireAuth, (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  return res.json({ requests: listCustomProjectRequests(userId) });
});
router.get("/custom-requests/:id", requireAuth, (req, res) => {
  const userId = authenticatedUserId(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const request = getCustomProjectRequest(req.params.id, userId);
  if (!request) return res.status(404).json({ message: "Project request not found." });
  return res.json({ request });
});

export default router;
