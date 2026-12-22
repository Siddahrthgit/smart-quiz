import { Router, Request } from "express";
import fs from "node:fs";
import path from "node:path";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import {
  addShopCartItem,
  createShopOrder,
  getShopCart,
  listPublishedShopProducts,
  getPublishedShopProductSampleAsset,
  getPublishedShopProductBySlug,
  removeShopCartItem,
  updateShopCartItem,
} from "../data/shop.store";

const router = Router();
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many shop changes. Please wait and try again." },
});

function userId(req: Request) {
  return (req as Request & { user?: { id?: string } }).user?.id;
}
function unavailable(res: any, error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message === "SHOP_MIGRATION_REQUIRED") return res.status(503).json({ code: message, message: "The shop database upgrade is not installed yet. No order or payment has been created." });
  if (message === "SHOP_DATABASE_NOT_READY") return res.status(503).json({ code: message, message: "The shop database is not available yet." });
  if (message === "CART_QUANTITY_LIMIT") return res.status(400).json({ code: message, message: "A product is limited to 10 units per cart." });
  console.error("Dia4AI shop request failed", message || "unknown error");
  return res.status(500).json({ message: "The shop request could not be completed." });
}

router.get("/status", (_req, res) => res.json({ checkoutEnabled: process.env.SHOP_CHECKOUT_ENABLED === "true" }));

router.get("/products/:slug/sample", rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: "draft-8", legacyHeaders: false }), (req, res) => {
  try {
    const slug = String(req.params.slug || "").slice(0, 100);
    const assetKey = getPublishedShopProductSampleAsset(slug);
    if (!assetKey) return res.status(404).json({ message: "No public sample is available for this published product." });
    const root = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
    const candidate = path.resolve(root, assetKey);
    if (candidate === root || !candidate.startsWith(root + path.sep)) return res.status(403).json({ message: "Invalid sample asset." });
    const realRoot = fs.realpathSync(root);
    const realFile = fs.realpathSync(candidate);
    if (!realFile.startsWith(realRoot + path.sep) || !fs.statSync(realFile).isFile()) return res.status(404).json({ message: "Sample file not found." });
    const extension = path.extname(realFile).toLowerCase();
    const inline = [".pdf", ".png", ".jpg", ".jpeg", ".webp"].includes(extension);
    res.setHeader("Cache-Control", "public, max-age=300");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (inline) res.setHeader("Content-Disposition", "inline; filename=\"" + path.basename(realFile).replace(/[\"\\r\\n]/g, "_") + "\"");
    else res.setHeader("Content-Disposition", "attachment; filename=\"" + path.basename(realFile).replace(/[\"\\r\\n]/g, "_") + "\"");
    return res.sendFile(realFile);
  } catch {
    return res.status(404).json({ message: "Sample file is not available." });
  }
});

router.get("/products/:slug", (req, res) => {
  try {
    const slug = String(req.params.slug || "").slice(0, 100);
    const product = getPublishedShopProductBySlug(slug);
    if (!product) return res.status(404).json({ message: "Published product not found." });
    return res.json({ product, checkoutEnabled: process.env.SHOP_CHECKOUT_ENABLED === "true" });
  } catch (error) { return unavailable(res,error); }
});

router.get("/products", (req, res) => {
  try {
    const category = typeof req.query.category === "string" ? req.query.category.slice(0, 80) : undefined;
    return res.json({ products: listPublishedShopProducts(category) });
  } catch (error) { return unavailable(res,error); }
});

router.get("/cart", requireAuth, (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  try { return res.json(getShopCart(id)); }
  catch (error) { return unavailable(res,error); }
});

router.post("/cart/items", requireAuth, writeLimiter, (req, res) => {
  const id = userId(req);
  const productId = typeof req.body?.productId === "string" ? req.body.productId : "";
  const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  if (!productId || productId.length > 100 || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return res.status(400).json({ message: "Provide a valid productId and quantity from 1 to 10." });
  }
  try {
    const cart = addShopCartItem(id,productId,quantity);
    return cart ? res.status(200).json(cart) : res.status(404).json({ message: "Published product not found." });
  } catch (error) { return unavailable(res,error); }
});

router.patch("/cart/items/:itemId", requireAuth, writeLimiter, (req, res) => {
  const id = userId(req);
  const itemId = String(req.params.itemId || "");
  const quantity = Number(req.body?.quantity);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  if (!itemId || itemId.length > 100 || !Number.isInteger(quantity) || quantity < 0 || quantity > 10) {
    return res.status(400).json({ message: "Provide a quantity from 0 to 10; zero removes the item." });
  }
  try {
    const cart = updateShopCartItem(id,itemId,quantity);
    return cart ? res.json(cart) : res.status(404).json({ message: "Cart item not found." });
  } catch (error) { return unavailable(res,error); }
});

router.delete("/cart/items/:itemId", requireAuth, writeLimiter, (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  try {
    const cart = removeShopCartItem(id,String(req.params.itemId || ""));
    return cart ? res.json(cart) : res.status(404).json({ message: "Cart item not found." });
  } catch (error) { return unavailable(res,error); }
});

router.post("/orders", requireAuth, writeLimiter, (req, res) => {
  const id = userId(req);
  const currency = req.body?.currency;
  const productId = typeof req.body?.productId === "string" ? req.body.productId : undefined;
  const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);
  const idempotencyKey = req.header("Idempotency-Key") || "";
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  if (!["NPR","USD"].includes(currency) || !idempotencyKey || idempotencyKey.length > 120 ||
      (productId && productId.length > 100) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    return res.status(400).json({ message: "Choose NPR or USD, provide an Idempotency-Key, and use a quantity from 1 to 10." });
  }
  try {
    const order = createShopOrder(id,currency,idempotencyKey,productId,quantity);
    if (!order) return res.status(400).json({ message: productId ? "Published product not found." : "Your cart is empty." });
    return res.status(201).json({
      order,
      payment: { status: "not_started", message: "Order created. Payment has not been started yet; no download is unlocked." },
    });
  } catch (error) { return unavailable(res,error); }
});

export default router;
