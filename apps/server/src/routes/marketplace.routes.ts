import { Router } from "express";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { requireAuth, optionalAuth } from "../middleware/auth.middleware";
import { createMarketplaceRepository, MarketplaceError } from "../marketplace/listings.repository";
import { parseListingPatch, validateCompleteListing, LISTING_KINDS, ListingPatch } from "../marketplace/validation";

const router = Router();

function databaseFile() {
  return path.resolve(process.env.SQLITE_DATA_FILE || path.join(
    path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
    "iia.sqlite",
  ));
}

const repository = createMarketplaceRepository(databaseFile());

function userId(req: any): string | undefined {
  const id = req.user?.id;
  return typeof id === "string" && id.trim() ? id : undefined;
}

function sendError(res: any, error: unknown, correlationId: string) {
  if (error instanceof MarketplaceError) {
    return res.status(error.status).json({
      message: error.message, code: error.code, ...(error.details.length ? { details: error.details } : {}),
    });
  }
  // Log full detail server-side only; never return database messages to clients.
  console.error(JSON.stringify({ event: "marketplace.error", correlationId, message: error instanceof Error ? error.message : "unknown" }));
  return res.status(500).json({ message: "Marketplace request failed.", code: "MARKETPLACE_ERROR", correlationId });
}

function intParam(raw: unknown, fallback: number, min: number, max: number): number | null {
  if (raw === undefined) return fallback;
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return value >= min && value <= max ? value : null;
}

function textParam(raw: unknown, max: number): string | undefined | null {
  if (raw === undefined) return undefined;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length > max) return null;
  return trimmed || undefined;
}

router.get("/categories", (req, res) => {
  const correlationId = randomUUID();
  try {
    return res.json({ items: repository.listCategories() });
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

// Public search: published listings only.
router.get("/", (req, res) => {
  const correlationId = randomUUID();
  const page = intParam(req.query.page, 1, 1, 10000);
  const pageSize = intParam(req.query.pageSize, 12, 1, 50);
  const q = textParam(req.query.q, 100);
  const city = textParam(req.query.city, 80);
  const categorySlug = textParam(req.query.category, 60);
  const kind = textParam(req.query.kind, 20);
  const sort = typeof req.query.sort === "string" ? req.query.sort : "newest";
  const errors: string[] = [];
  if (page === null) errors.push("page must be a positive integer.");
  if (pageSize === null) errors.push("pageSize must be between 1 and 50.");
  if (q === null) errors.push("q must be at most 100 characters.");
  if (city === null) errors.push("city must be at most 80 characters.");
  if (categorySlug === null || (categorySlug !== undefined && !/^[a-z0-9-]{2,60}$/.test(categorySlug))) errors.push("category is invalid.");
  if (kind === null || (kind !== undefined && !(LISTING_KINDS as readonly string[]).includes(kind))) errors.push("kind is invalid.");
  if (!["newest", "price_asc", "price_desc"].includes(sort)) errors.push("sort is invalid.");
  if (errors.length) return res.status(400).json({ message: "Invalid search parameters.", code: "INVALID_QUERY", details: errors });
  try {
    return res.json(repository.searchPublished({
      q: q ?? undefined,
      categorySlug: categorySlug ?? undefined,
      city: city ?? undefined,
      kind: kind ?? undefined,
      sort: sort as "newest" | "price_asc" | "price_desc",
      page: page!,
      pageSize: pageSize!,
    }));
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

// Seller's own listings, every status. Must be declared before "/:id".
router.get("/mine", requireAuth, (req, res) => {
  const correlationId = randomUUID();
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  try {
    return res.json({ items: repository.listOwnListings(uid) });
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

// Public visitors see published listings. Owners also see their own drafts and archived listings.
router.get("/:id", optionalAuth, (req, res) => {
  const correlationId = randomUUID();
  try {
    const record = repository.getVisibleListing(req.params.id, userId(req));
    return record ? res.json(record) : res.status(404).json({ message: "Listing not found.", code: "LISTING_NOT_FOUND" });
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

router.post("/", requireAuth, (req, res) => {
  const correlationId = randomUUID();
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  const parsed = parseListingPatch(req.body);
  if (parsed.errors.length) {
    return res.status(400).json({ message: "The listing is invalid.", code: "VALIDATION_FAILED", details: parsed.errors });
  }
  const complete = validateCompleteListing(parsed.value as ListingPatch);
  if (complete.errors.length) {
    return res.status(400).json({ message: "The listing is invalid.", code: "VALIDATION_FAILED", details: complete.errors });
  }
  try {
    return res.status(201).json(repository.createListing(uid, complete.value, { correlationId }));
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

router.patch("/:id", requireAuth, (req, res) => {
  const correlationId = randomUUID();
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  const parsed = parseListingPatch(req.body);
  if (parsed.errors.length) {
    return res.status(400).json({ message: "The listing is invalid.", code: "VALIDATION_FAILED", details: parsed.errors });
  }
  if (Object.keys(parsed.value).length === 0) {
    return res.status(400).json({ message: "No updatable fields were provided.", code: "EMPTY_UPDATE" });
  }
  try {
    return res.json(repository.updateListing(uid, req.params.id, parsed.value, { correlationId }));
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

// DELETE archives the listing rather than removing rows.
router.delete("/:id", requireAuth, (req, res) => {
  const correlationId = randomUUID();
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  try {
    const record = repository.archiveListing(uid, req.params.id, { correlationId });
    return res.json({ id: record.id, status: record.status });
  } catch (error) {
    return sendError(res, error, correlationId);
  }
});

export default router;
