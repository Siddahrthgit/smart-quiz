import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { inspectProduct } from "../shop/product-inspector";
import { getPublishedShopProduct } from "../data/shop.store";

const router = Router();

router.post("/", requireAuth, (req, res) => {
  const productId = typeof req.body?.productId === "string" ? req.body.productId : "";
  if (!productId) return res.status(400).json({ message: "productId is required." });
  const product = getPublishedShopProduct(productId);
  if (!product) return res.status(404).json({ message: "Published product not found." });
  return res.json(inspectProduct({
    product: {
      name: product.name,
      category: product.category,
      description: product.description,
      productType: product.productType,
      compatibility: Array.isArray(product.compatibility) ? product.compatibility.filter((value: unknown): value is string => typeof value === "string") : [],
      limitations: Array.isArray(product.limitations) ? product.limitations.filter((value: unknown): value is string => typeof value === "string") : [],
      licenseSummary: product.licenseSummary,
      sampleAvailable: product.sampleAvailable,
    },
    usage: {
      workload: typeof req.body?.workload === "string" ? req.body.workload.slice(0, 500) : undefined,
      environment: typeof req.body?.environment === "string" ? req.body.environment.slice(0, 500) : undefined,
      frequency: typeof req.body?.frequency === "string" ? req.body.frequency.slice(0, 200) : undefined,
      budget: Number.isFinite(Number(req.body?.budget)) ? Number(req.body.budget) : undefined,
      mustHave: Array.isArray(req.body?.mustHave) ? req.body.mustHave.filter((x: unknown) => typeof x === "string").slice(0, 20) : [],
    },
  }));
});

export default router;
