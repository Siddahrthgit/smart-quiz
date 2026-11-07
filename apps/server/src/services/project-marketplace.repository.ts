import { randomUUID } from "node:crypto";
import { getDatabase } from "../data/store";

export type MarketplaceCategory = { id: string; parentId: string | null; slug: string; label: string; sortOrder: number };
export type CustomProjectRequestInput = {
  requesterUserId: string; workspaceId: string; title: string; field: string; categoryId?: string;
  brief: string; intendedUse?: string; constraints?: Record<string, unknown>;
  deliverables?: string[]; preferredFormats?: string[]; budgetMinor?: number;
  budgetCurrency?: string; targetDate?: string;
};
const db = () => getDatabase();

export function listMarketplaceCategories(): MarketplaceCategory[] {
  return (db().prepare("SELECT id, parent_id AS parentId, slug, label, sort_order AS sortOrder FROM project_categories WHERE active = 1 ORDER BY sort_order, label") as any).all() as MarketplaceCategory[];
}

export function listPublishedProducts(input: { category?: string; search?: string; limit: number; offset: number }) {
  const clauses = ["p.status = 'published'"];
  const values: (string | number)[] = [];
  if (input.category) { clauses.push("c.slug = ?"); values.push(input.category); }
  if (input.search) { clauses.push("(p.title LIKE ? OR p.summary LIKE ?)"); values.push(`%${input.search}%`, `%${input.search}%`); }
  const where = clauses.join(" AND ");
  const total = db().prepare(`SELECT COUNT(*) AS count FROM project_products p JOIN project_categories c ON c.id = p.category_id WHERE ${where}`).get(...values) as { count: number };
  const products = (db().prepare(`SELECT p.id, p.slug, p.title, p.summary, p.price_minor AS priceMinor, p.currency, c.slug AS category, c.label AS categoryLabel, p.current_version_id AS currentVersionId, p.updated_at AS updatedAt FROM project_products p JOIN project_categories c ON c.id = p.category_id WHERE ${where} ORDER BY p.updated_at DESC LIMIT ? OFFSET ?`) as any).all(...values, input.limit, input.offset);
  return { products, total: Number(total.count), limit: input.limit, offset: input.offset };
}

export function getPublishedProductBySlug(slug: string) {
  return db().prepare(`SELECT p.id, p.slug, p.title, p.summary, p.price_minor AS priceMinor, p.currency,
    c.slug AS category, c.label AS categoryLabel, v.version, v.change_summary AS changeSummary,
    v.validation_status AS validationStatus, v.manifest_json AS manifestJson
    FROM project_products p JOIN project_categories c ON c.id = p.category_id
    LEFT JOIN project_product_versions v ON v.id = p.current_version_id
    WHERE p.slug = ? AND p.status = 'published'`).get(slug) as Record<string, unknown> | undefined;
}

export function createCustomProjectRequest(input: CustomProjectRequestInput) {
  const id = randomUUID(), now = new Date().toISOString();
  const database = db();
  const insert = database.prepare(`INSERT INTO custom_project_requests
    (id, requester_user_id, workspace_id, title, field, category_id, brief, intended_use,
     constraints_json, deliverables_json, preferred_formats_json, budget_minor, budget_currency,
     target_date, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`);
  database.exec("BEGIN IMMEDIATE");
  try {
    insert.run(id, input.requesterUserId, input.workspaceId, input.title, input.field,
      input.categoryId ?? null, input.brief, input.intendedUse ?? "",
      JSON.stringify(input.constraints ?? {}), JSON.stringify(input.deliverables ?? []),
      JSON.stringify(input.preferredFormats ?? []), input.budgetMinor ?? null,
      input.budgetCurrency ?? "NPR", input.targetDate ?? null, now, now);
    database.prepare("INSERT INTO project_activity_events (id, project_request_id, actor_user_id, event_type, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(randomUUID(), id, input.requesterUserId, "request.submitted", "{}", now);
    database.exec("COMMIT");
  } catch (error) { try { database.exec("ROLLBACK"); } catch {} throw error; }
  return getCustomProjectRequest(id, input.requesterUserId);
}

function parseRequestRow(row: any) {
  if (!row) return undefined;
  return { id: row.id, title: row.title, field: row.field, categoryId: row.categoryId,
    brief: row.brief, intendedUse: row.intendedUse, constraints: JSON.parse(row.constraintsJson),
    deliverables: JSON.parse(row.deliverablesJson), preferredFormats: JSON.parse(row.preferredFormatsJson),
    budgetMinor: row.budgetMinor, budgetCurrency: row.budgetCurrency, targetDate: row.targetDate,
    status: row.status, createdAt: row.createdAt, updatedAt: row.updatedAt };
}
const requestSelect = `SELECT id, title, field, category_id AS categoryId, brief, intended_use AS intendedUse,
  constraints_json AS constraintsJson, deliverables_json AS deliverablesJson,
  preferred_formats_json AS preferredFormatsJson, budget_minor AS budgetMinor,
  budget_currency AS budgetCurrency, target_date AS targetDate, status,
  created_at AS createdAt, updated_at AS updatedAt
  FROM custom_project_requests`;

export function getCustomProjectRequest(id: string, requesterUserId: string) {
  const row = db().prepare(`${requestSelect} WHERE id = ? AND requester_user_id = ?`).get(id, requesterUserId);
  return parseRequestRow(row);
}
export function listCustomProjectRequests(requesterUserId: string) {
  return ((db().prepare(`${requestSelect} WHERE requester_user_id = ? ORDER BY updated_at DESC LIMIT 100`) as any).all(requesterUserId) as any[]).map(parseRequestRow);
}
