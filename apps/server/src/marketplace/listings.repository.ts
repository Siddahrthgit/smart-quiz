// SQLite persistence for marketplace listings. Every write runs in BEGIN IMMEDIATE and is scoped
// by owner_user_id in the same statement, so ownership is enforced inside the transaction.
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { ListingInput, ListingPatch, validateCompleteListing } from "./validation";

declare const require: any;
const { DatabaseSync } = require("node:sqlite");

export class MarketplaceError extends Error {
  status: number;
  code: string;
  details: string[];
  constructor(status: number, code: string, message: string, details: string[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type ListingRecord = {
  id: string;
  ownerUserId: string;
  sellerName: string;
  category: { id: string; slug: string; name: string };
  kind: string;
  title: string;
  description: string;
  itemCondition: string | null;
  price: { amount: number | null; currency: "NPR"; unit: string | null };
  quoteOnRequest: boolean;
  location: { city: string; region: string | null };
  availability: string;
  status: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type SearchFilters = {
  q?: string;
  categorySlug?: string;
  city?: string;
  kind?: string;
  sort: "newest" | "price_asc" | "price_desc";
  page: number;
  pageSize: number;
};

export type RequestContext = { correlationId: string };

const LISTING_SELECT = `
  SELECT l.id AS id, l.owner_user_id AS ownerUserId, u.name AS sellerName,
         c.id AS categoryId, c.slug AS categorySlug, c.name AS categoryName,
         l.kind AS kind, l.title AS title, l.description AS description,
         l.item_condition AS itemCondition, l.price_amount AS priceAmount,
         l.price_currency AS priceCurrency, l.price_unit AS priceUnit,
         l.quote_on_request AS quoteOnRequest, l.location_city AS locationCity,
         l.location_region AS locationRegion, l.availability AS availability,
         l.status AS status, l.created_at AS createdAt, l.updated_at AS updatedAt,
         l.published_at AS publishedAt
  FROM marketplace_listings l
  JOIN marketplace_categories c ON c.id = l.category_id
  JOIN users u ON u.id = l.owner_user_id`;

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (match) => "\\" + match);
}

function openDatabase(databaseFile: string) {
  if (!fs.existsSync(databaseFile)) {
    throw new MarketplaceError(503, "MARKETPLACE_UNAVAILABLE", "Marketplace storage is not available.");
  }
  const db = new DatabaseSync(databaseFile);
  try {
    db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
    const version = Number(db.prepare("PRAGMA user_version").get().user_version);
    if (version < 6) {
      throw new MarketplaceError(503, "MARKETPLACE_SCHEMA_MISSING", "Marketplace schema has not been applied.");
    }
    return db;
  } catch (error) {
    try { db.close(); } catch {}
    throw error;
  }
}

function insertAudit(db: any, entry: {
  actorUserId: string; action: string; resourceId: string; outcome: "success" | "denied" | "failure";
  correlationId: string; metadata?: unknown;
}) {
  db.prepare(`INSERT INTO audit_events
    (id,actor_user_id,action,resource_type,resource_id,outcome,correlation_id,metadata_json,created_at)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(
    randomUUID(), entry.actorUserId, entry.action, "marketplace_listing", entry.resourceId,
    entry.outcome, entry.correlationId, entry.metadata === undefined ? null : JSON.stringify(entry.metadata),
    new Date().toISOString(),
  );
}

function hydrate(db: any, rows: any[]): ListingRecord[] {
  if (rows.length === 0) return [];
  const placeholders = rows.map(() => "?").join(",");
  const imageRows = db.prepare(
    `SELECT listing_id AS listingId, url FROM marketplace_listing_images
     WHERE listing_id IN (${placeholders}) ORDER BY position ASC, id ASC`,
  ).all(...rows.map((row) => row.id));
  const imagesById = new Map<string, string[]>();
  for (const image of imageRows) {
    const list = imagesById.get(image.listingId) ?? [];
    list.push(image.url);
    imagesById.set(image.listingId, list);
  }
  return rows.map((row) => toRecord(row, imagesById.get(row.id) ?? []));
}

function toRecord(row: any, images: string[]): ListingRecord {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    sellerName: row.sellerName,
    category: { id: row.categoryId, slug: row.categorySlug, name: row.categoryName },
    kind: row.kind,
    title: row.title,
    description: row.description,
    itemCondition: row.itemCondition ?? null,
    price: { amount: row.priceAmount ?? null, currency: "NPR", unit: row.priceUnit ?? null },
    quoteOnRequest: row.quoteOnRequest === 1,
    location: { city: row.locationCity, region: row.locationRegion ?? null },
    availability: row.availability,
    status: row.status,
    images,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    publishedAt: row.publishedAt ?? null,
  };
}

export function createMarketplaceRepository(databaseFile: string) {
  function withDb<T>(fn: (db: any) => T): T {
    const db = openDatabase(databaseFile);
    try {
      return fn(db);
    } finally {
      try { db.close(); } catch {}
    }
  }

  function transaction<T>(fn: (db: any) => T): T {
    return withDb((db) => {
      db.exec("BEGIN IMMEDIATE");
      try {
        const result = fn(db);
        db.exec("COMMIT");
        return result;
      } catch (error) {
        try { db.exec("ROLLBACK"); } catch {}
        throw error;
      }
    });
  }

  function findCategoryId(db: any, slug: string): string {
    const row = db.prepare("SELECT id FROM marketplace_categories WHERE slug = ?").get(slug);
    if (!row) throw new MarketplaceError(400, "CATEGORY_NOT_FOUND", "Choose a valid category.");
    return row.id;
  }

  function getById(db: any, id: string): ListingRecord | null {
    const row = db.prepare(`${LISTING_SELECT} WHERE l.id = ?`).get(id);
    return row ? hydrate(db, [row])[0] : null;
  }

  function listCategories() {
    return withDb((db) => db.prepare(
      "SELECT id, slug, name, sort_order AS sortOrder FROM marketplace_categories ORDER BY sort_order ASC, name ASC",
    ).all());
  }

  function searchPublished(filters: SearchFilters) {
    return withDb((db) => {
      const where = ["l.status = 'published'"];
      const params: any[] = [];
      if (filters.q) {
        where.push("(l.title LIKE ? ESCAPE '\\' OR l.description LIKE ? ESCAPE '\\')");
        const pattern = `%${escapeLike(filters.q)}%`;
        params.push(pattern, pattern);
      }
      if (filters.categorySlug) { where.push("c.slug = ?"); params.push(filters.categorySlug); }
      if (filters.city) { where.push("l.location_city = ? COLLATE NOCASE"); params.push(filters.city); }
      if (filters.kind) { where.push("l.kind = ?"); params.push(filters.kind); }
      const whereSql = where.join(" AND ");

      const order = filters.sort === "price_asc"
        ? "l.quote_on_request ASC, l.price_amount ASC, l.id ASC"
        : filters.sort === "price_desc"
          ? "l.quote_on_request ASC, l.price_amount DESC, l.id ASC"
          : "l.published_at DESC, l.id ASC";

      const total = db.prepare(
        `SELECT COUNT(*) AS total FROM marketplace_listings l JOIN marketplace_categories c ON c.id = l.category_id WHERE ${whereSql}`,
      ).get(...params).total as number;

      const rows = db.prepare(`${LISTING_SELECT} WHERE ${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`)
        .all(...params, filters.pageSize, (filters.page - 1) * filters.pageSize);

      return {
        items: hydrate(db, rows),
        total,
        page: filters.page,
        pageSize: filters.pageSize,
        totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
      };
    });
  }

  /** Public users see published listings only. The owner also sees their own drafts and archived listings. */
  function getVisibleListing(id: string, viewerUserId?: string): ListingRecord | null {
    return withDb((db) => {
      const record = getById(db, id);
      if (!record) return null;
      if (record.status === "published" || (viewerUserId && record.ownerUserId === viewerUserId)) return record;
      return null;
    });
  }

  function listOwnListings(ownerUserId: string): ListingRecord[] {
    return withDb((db) => hydrate(db,
      db.prepare(`${LISTING_SELECT} WHERE l.owner_user_id = ? ORDER BY l.updated_at DESC, l.id ASC LIMIT 100`)
        .all(ownerUserId)));
  }

  function createListing(ownerUserId: string, input: ListingInput, ctx: RequestContext): ListingRecord {
    const id = transaction((db) => {
      const categoryId = findCategoryId(db, input.categorySlug);
      const now = new Date().toISOString();
      const listingId = randomUUID();
      db.prepare(`INSERT INTO marketplace_listings
        (id,owner_user_id,category_id,kind,title,description,item_condition,price_amount,price_currency,price_unit,
         quote_on_request,location_city,location_region,availability,status,created_at,updated_at,published_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
        listingId, ownerUserId, categoryId, input.kind, input.title, input.description, input.itemCondition,
        input.priceAmount, "NPR", input.priceUnit, input.quoteOnRequest ? 1 : 0, input.locationCity,
        input.locationRegion, input.availability, input.status, now, now,
        input.status === "published" ? now : null,
      );
      input.imageUrls.forEach((url, position) => {
        db.prepare("INSERT INTO marketplace_listing_images (id,listing_id,url,position,created_at) VALUES (?,?,?,?,?)")
          .run(randomUUID(), listingId, url, position, now);
      });
      insertAudit(db, {
        actorUserId: ownerUserId, action: "listing.created", resourceId: listingId, outcome: "success",
        correlationId: ctx.correlationId, metadata: { status: input.status, categorySlug: input.categorySlug },
      });
      return listingId;
    });
    return withDb((db) => getById(db, id)!);
  }

  /** Applies a partial update. Ownership, archive state and the merged result are checked inside the transaction. */
  function updateListing(ownerUserId: string, listingId: string, patch: ListingPatch, ctx: RequestContext): ListingRecord {
    transaction((db) => {
      const row = db.prepare(`${LISTING_SELECT} WHERE l.id = ? AND l.owner_user_id = ?`).get(listingId, ownerUserId);
      if (!row) throw new MarketplaceError(404, "LISTING_NOT_FOUND", "Listing not found.");
      if (row.status === "archived") {
        throw new MarketplaceError(409, "LISTING_ARCHIVED", "Archived listings cannot be edited.");
      }
      const currentImages = db.prepare(
        "SELECT url FROM marketplace_listing_images WHERE listing_id = ? ORDER BY position ASC, id ASC",
      ).all(listingId).map((image: any) => image.url);

      const merged = {
        categorySlug: row.categorySlug,
        kind: row.kind,
        title: row.title,
        description: row.description,
        itemCondition: row.itemCondition ?? null,
        priceAmount: row.priceAmount ?? null,
        priceUnit: row.priceUnit ?? null,
        quoteOnRequest: row.quoteOnRequest === 1,
        locationCity: row.locationCity,
        locationRegion: row.locationRegion ?? null,
        availability: row.availability,
        status: row.status,
        imageUrls: currentImages,
        ...patch,
      };
      const { value, errors } = validateCompleteListing(merged);
      if (errors.length) {
        throw new MarketplaceError(400, "VALIDATION_FAILED", "The listing is invalid.", errors);
      }
      const categoryId = findCategoryId(db, value.categorySlug);
      const now = new Date().toISOString();
      const publishedAt = value.status === "published" ? (row.publishedAt ?? now) : row.publishedAt;

      db.prepare(`UPDATE marketplace_listings SET
          category_id=?, kind=?, title=?, description=?, item_condition=?, price_amount=?, price_unit=?,
          quote_on_request=?, location_city=?, location_region=?, availability=?, status=?,
          updated_at=?, published_at=?
        WHERE id=? AND owner_user_id=?`).run(
        categoryId, value.kind, value.title, value.description, value.itemCondition, value.priceAmount,
        value.priceUnit, value.quoteOnRequest ? 1 : 0, value.locationCity, value.locationRegion,
        value.availability, value.status, now, publishedAt, listingId, ownerUserId,
      );
      if (patch.imageUrls !== undefined) {
        db.prepare("DELETE FROM marketplace_listing_images WHERE listing_id = ?").run(listingId);
        value.imageUrls.forEach((url, position) => {
          db.prepare("INSERT INTO marketplace_listing_images (id,listing_id,url,position,created_at) VALUES (?,?,?,?,?)")
            .run(randomUUID(), listingId, url, position, now);
        });
      }
      insertAudit(db, {
        actorUserId: ownerUserId, action: "listing.updated", resourceId: listingId, outcome: "success",
        correlationId: ctx.correlationId, metadata: { fields: Object.keys(patch) },
      });
    });
    return withDb((db) => getById(db, listingId)!);
  }

  /** DELETE archives the listing. Records are kept for audit and for any future order or message references. */
  function archiveListing(ownerUserId: string, listingId: string, ctx: RequestContext): ListingRecord {
    transaction((db) => {
      const row = db.prepare("SELECT status FROM marketplace_listings WHERE id = ? AND owner_user_id = ?")
        .get(listingId, ownerUserId);
      if (!row) throw new MarketplaceError(404, "LISTING_NOT_FOUND", "Listing not found.");
      if (row.status === "archived") return;
      db.prepare("UPDATE marketplace_listings SET status = 'archived', updated_at = ? WHERE id = ? AND owner_user_id = ?")
        .run(new Date().toISOString(), listingId, ownerUserId);
      insertAudit(db, {
        actorUserId: ownerUserId, action: "listing.archived", resourceId: listingId, outcome: "success",
        correlationId: ctx.correlationId,
      });
    });
    return withDb((db) => getById(db, listingId)!);
  }

  return {
    listCategories, searchPublished, getVisibleListing, listOwnListings,
    createListing, updateListing, archiveListing,
  };
}
