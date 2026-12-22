import { Router, Request } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getPurchasedShopApp } from "../data/shop.store";
import { getAppProductManifest } from "../shop/app-products";

const router = Router();

router.get("/:slug", requireAuth, (req, res) => {
  const userId = (req as Request & { user?: { id?: string } }).user?.id;
  const slug = String(req.params.slug || "");
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  const manifest = getAppProductManifest(slug);
  if (!manifest) return res.status(404).json({ message: "App product not found." });

  try {
    const access = getPurchasedShopApp(userId, slug);
    if (!access) return res.status(403).json({
      code: "APP_PURCHASE_REQUIRED",
      message: "Purchase verification is required before opening this app.",
      product: manifest.productName,
    });
    return res.json({ product: manifest, access: { orderId: access.orderId, purchasedAt: access.paidAt } });
  } catch (error) {
    console.error("Shop app access check failed", error instanceof Error ? error.message : error);
    return res.status(500).json({ message: "The app access check could not be completed." });
  }
});

export default router;
