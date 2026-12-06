import { Router } from "express";
import { requireShopAdmin } from "../shop/shop-admin";
import { createShopProduct, listShopProductsForAdmin, updateShopProduct } from "../data/shop.store";

const router = Router();
router.use(requireShopAdmin);

router.get("/products", (_req, res) => {
  try { return res.json({ products: listShopProductsForAdmin() }); }
  catch (error) { return res.status(500).json({ message: error instanceof Error ? error.message : "Unable to load products." }); }
});

router.post("/products", (req, res) => {
  try {
    const product = createShopProduct(req.body || {});
    return res.status(201).json({ product });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create product.";
    return res.status(400).json({ message });
  }
});

router.patch("/products/:id", (req, res) => {
  try {
    const product = updateShopProduct(String(req.params.id), req.body || {});
    return product ? res.json({ product }) : res.status(404).json({ message: "Product not found." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update product.";
    return res.status(400).json({ message });
  }
});

export default router;
