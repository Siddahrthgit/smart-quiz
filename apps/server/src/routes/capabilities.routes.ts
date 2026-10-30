import { Router } from "express";
import { CAPABILITY_CATEGORIES, getCapabilitySummary, listCapabilities } from "../capabilities/registry";

const router = Router();
const allowedStatuses = new Set(["implemented", "verified", "planned"]);

router.get("/", (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const search = typeof req.query.search === "string" ? req.query.search.slice(0, 100) : undefined;

  if (category && !CAPABILITY_CATEGORIES.includes(category as (typeof CAPABILITY_CATEGORIES)[number])) {
    return res.status(400).json({ message: "Unknown capability category.", allowedCategories: CAPABILITY_CATEGORIES });
  }
  if (status && !allowedStatuses.has(status)) {
    return res.status(400).json({ message: "Unknown capability status.", allowedStatuses: [...allowedStatuses] });
  }

  const capabilities = listCapabilities({ category, status, search });
  return res.json({
    summary: getCapabilitySummary(),
    filters: { category: category || null, status: status || null, search: search || null },
    capabilities,
  });
});

export default router;
