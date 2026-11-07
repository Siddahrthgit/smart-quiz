import { randomUUID } from "node:crypto";
import { getDatabase, userHasWorkspaceAccess } from "../data/store";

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


export function getPublishedProductById(id: string) {
  return db().prepare(`SELECT p.id, p.slug, p.title, p.summary, p.price_minor AS priceMinor, p.currency,
    p.category_id AS categoryId, p.current_version_id AS currentVersionId, v.version,
    v.manifest_json AS manifestJson, v.validation_status AS validationStatus
    FROM project_products p LEFT JOIN project_product_versions v ON v.id = p.current_version_id
    WHERE p.id = ? AND p.status = 'published'`).get(id) as any;
}

export function createPurchase(input: { userId: string; workspaceId: string; productId: string; idempotencyKey: string }) {
  const existing = db().prepare(`SELECT * FROM project_purchases WHERE buyer_user_id = ? AND idempotency_key = ?`).get(input.userId, input.idempotencyKey) as any;
  if (existing) return existing;
  const product = getPublishedProductById(input.productId);
  if (!product || !product.currentVersionId) return undefined;
  const id = randomUUID(), now = new Date().toISOString();
  db().prepare(`INSERT INTO project_purchases
    (id,buyer_user_id,buyer_workspace_id,product_id,product_version_id,amount_minor,currency,payment_state,entitlement_state,idempotency_key,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,'pending','none',?,?,?)`)
    .run(id,input.userId,input.workspaceId,product.id,product.currentVersionId,product.priceMinor,product.currency,input.idempotencyKey,now,now);
  return db().prepare("SELECT * FROM project_purchases WHERE id = ?").get(id);
}

export function listLibraryForUser(userId: string) {
  return (db().prepare(`SELECT pu.id AS purchaseId, pu.payment_state AS paymentState, pu.entitlement_state AS entitlementState,
    pu.amount_minor AS amountMinor, pu.currency, pu.created_at AS purchasedAt,
    p.id AS productId, p.slug, p.title, p.summary, v.version, v.validation_status AS validationStatus,
    pw.id AS projectWorkspaceId
    FROM project_purchases pu JOIN project_products p ON p.id=pu.product_id
    JOIN project_product_versions v ON v.id=pu.product_version_id
    LEFT JOIN project_workspaces pw ON pw.source_purchase_id=pu.id
    WHERE pu.buyer_user_id=? ORDER BY pu.updated_at DESC`) as any).all(userId);
}

export function listProjectDeliverablesForUser(workspaceId: string, userId: string) {
  const workspace = db().prepare("SELECT id FROM project_workspaces WHERE id=? AND owner_user_id=?").get(workspaceId,userId) as any;
  if (!workspace) return undefined;
  return (db().prepare(`SELECT d.id,d.kind,d.title,d.file_id AS fileId,d.format,d.revision,d.required,d.metadata_json AS metadataJson
    FROM project_deliverables d JOIN project_workspaces pw ON pw.product_version_id=d.product_version_id
    WHERE pw.id=? AND pw.owner_user_id=? ORDER BY d.required DESC,d.title`) as any).all(workspaceId,userId);
}

export function getProjectAssistantProfile(workspaceId: string, userId: string) {
  return db().prepare(`SELECT ap.id, ap.instruction_version AS instructionVersion, ap.knowledge_scope_json AS knowledgeScopeJson,
    ap.capability_allowlist_json AS capabilityAllowlistJson, ap.config_json AS configJson
    FROM project_assistant_profiles ap JOIN project_workspaces pw ON pw.id=ap.project_workspace_id
    WHERE ap.project_workspace_id=? AND pw.owner_user_id=?`).get(workspaceId,userId) as any;
}

export function createOperatorProposal(input: { requestId:string; revision:number; scope:any; deliverables:any; milestones:any; amountMinor:number; currency:string; terms:string; expiresAt?:string }) {
  const id=randomUUID(), now=new Date().toISOString();
  db().prepare(`INSERT INTO custom_project_proposals
    (id,request_id,revision,scope_json,deliverables_json,milestones_json,amount_minor,currency,terms,expires_at,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(id,input.requestId,input.revision,JSON.stringify(input.scope),JSON.stringify(input.deliverables),JSON.stringify(input.milestones),input.amountMinor,input.currency,input.terms,input.expiresAt??null,now);
  const milestones=Array.isArray(input.milestones)?input.milestones:[];
  const stmt=db().prepare(`INSERT INTO custom_project_milestones(id,proposal_id,sequence_no,title,due_at,status,acceptance_criteria) VALUES(?,?,?,?,?,'pending',?)`);
  milestones.forEach((m:any,i:number)=>stmt.run(randomUUID(),id,i+1,String(m.title||`Milestone ${i+1}`).slice(0,160),typeof m.dueAt==='string'?m.dueAt:null,String(m.acceptanceCriteria||'').slice(0,1000)));
  return db().prepare("SELECT * FROM custom_project_proposals WHERE id=?").get(id);
}

export function updateCustomRequestStatus(requestId:string,status:string,actorUserId:string) {
  const allowed = new Set(['needs_information','under_review','proposal_ready','awaiting_customer_approval','approved','in_progress','internal_review','customer_review','revision_requested','delivered','closed','declined','cancelled','expired']);
  if(!allowed.has(status)) return undefined;
  const row=db().prepare("SELECT id,requester_user_id AS requesterUserId FROM custom_project_requests WHERE id=?").get(requestId) as any;
  if(!row) return undefined;
  const now=new Date().toISOString();
  db().prepare("UPDATE custom_project_requests SET status=?,updated_at=? WHERE id=?").run(status,now,requestId);
  db().prepare("INSERT INTO project_activity_events(id,project_request_id,actor_user_id,event_type,metadata_json,created_at) VALUES(?,?,?,?,?,?)").run(randomUUID(),requestId,actorUserId,`request.status.${status}`,"{}",now);
  return getCustomProjectRequest(requestId,row.requesterUserId);
}

export function acceptProposal(proposalId:string,userId:string) {
  const row=db().prepare(`SELECT p.*, r.requester_user_id AS requesterUserId, r.workspace_id AS requestWorkspaceId, r.title AS requestTitle, r.field AS requestField
    FROM custom_project_proposals p JOIN custom_project_requests r ON r.id=p.request_id
    WHERE p.id=? AND r.requester_user_id=?`).get(proposalId,userId) as any;
  if(!row) return undefined;
  if(row.expires_at && Date.parse(row.expires_at)<Date.now()) return {error:"expired"};
  const now=new Date().toISOString();
  db().exec("BEGIN IMMEDIATE");
  try {
    db().prepare("UPDATE custom_project_proposals SET approved_at=? WHERE id=?").run(now,proposalId);
    db().prepare("UPDATE custom_project_requests SET status='approved',updated_at=? WHERE id=?").run(now,row.requestId);
    db().prepare("INSERT INTO project_activity_events(id,project_request_id,actor_user_id,event_type,metadata_json,created_at) VALUES(?,?,?,?,?,?)")
      .run(randomUUID(),row.requestId,userId,"proposal.accepted",JSON.stringify({proposalId}),now);
    db().exec("COMMIT");
  } catch(e){try{db().exec("ROLLBACK");}catch{} throw e;}
  return db().prepare("SELECT id,request_id AS requestId,revision,scope_json AS scopeJson,deliverables_json AS deliverablesJson,milestones_json AS milestonesJson,amount_minor AS amountMinor,currency,terms,expires_at AS expiresAt,approved_at AS approvedAt FROM custom_project_proposals WHERE id=?").get(proposalId);
}

export function activatePurchaseEntitlement(input: { purchaseId: string; providerReference?: string }) {
  const database = db();
  const purchase = database.prepare(`SELECT * FROM project_purchases WHERE id=?`).get(input.purchaseId) as any;
  if (!purchase) return undefined;
  if (purchase.entitlement_state === "active") return getProjectWorkspaceByPurchaseId(input.purchaseId);
  const product = database.prepare(`SELECT p.id,p.slug,p.title,p.summary,p.current_version_id AS currentVersionId,
    c.slug AS category,c.label AS categoryLabel,v.version,v.manifest_json AS manifestJson,
    p.assistant_instruction_version AS assistantInstructionVersion
    FROM project_products p JOIN project_categories c ON c.id=p.category_id
    JOIN project_product_versions v ON v.id=p.current_version_id
    WHERE p.id=? AND p.status='published'`).get(purchase.product_id) as any;
  if (!product || product.currentVersionId !== purchase.product_version_id) return undefined;
  const existing = database.prepare("SELECT * FROM project_workspaces WHERE source_purchase_id=?").get(input.purchaseId) as any;
  if (existing) return existing;
  const workspaceId=randomUUID(), now=new Date().toISOString();
  const manifest=JSON.parse(product.manifestJson || "{}");
  const capabilities=Array.isArray(manifest.capabilityAllowlist) ? manifest.capabilityAllowlist.filter((x:any)=>typeof x==="string").slice(0,50) : [];
  const knowledgeScope={
    productId: product.id, productVersionId: product.currentVersionId, version: product.version,
    category: product.category, manifest, deliverableFileIds: Array.isArray(manifest.deliverables)
      ? manifest.deliverables.map((d:any)=>d?.fileId).filter((x:any)=>typeof x==="string").slice(0,100) : []
  };
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(`UPDATE project_purchases SET payment_state='paid', entitlement_state='active',
      provider_reference=COALESCE(?,provider_reference),updated_at=? WHERE id=?`).run(input.providerReference??null,now,input.purchaseId);
    database.prepare(`INSERT INTO project_workspaces
      (id,product_id,product_version_id,owner_user_id,owner_workspace_id,source_purchase_id,access_policy,created_at,updated_at)
      VALUES(?,?,?,?,?,?, 'owner',?,?)`).run(workspaceId,product.id,product.currentVersionId,purchase.buyer_user_id,purchase.buyer_workspace_id,input.purchaseId,now,now);
    database.prepare(`INSERT INTO project_assistant_profiles
      (id,project_workspace_id,instruction_version,knowledge_scope_json,capability_allowlist_json,config_json,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,?)`).run(randomUUID(),workspaceId,product.assistantInstructionVersion || "1",
      JSON.stringify(knowledgeScope),JSON.stringify(capabilities),JSON.stringify({
        projectTitle: product.title, projectSummary: product.summary, mode:"project-scoped",
        instruction: `You are Dia for the purchased project "${product.title}". Stay within this project's scope and never expose data from another project.`
      }),now,now);
    const deliverables=Array.isArray(manifest.deliverables)?manifest.deliverables:[];
    const dstmt=database.prepare(`INSERT INTO project_deliverables
      (id,product_version_id,kind,title,file_id,format,revision,required,metadata_json,created_at)
      VALUES(?,?,?,?,?,?,?,?,?,?)`);
    deliverables.slice(0,200).forEach((d:any,i:number)=>dstmt.run(
      randomUUID(),product.currentVersionId,String(d?.kind||"document").slice(0,40),
      String(d?.title||`Deliverable ${i+1}`).slice(0,200),typeof d?.fileId==="string"?d.fileId:null,
      String(d?.format||"").slice(0,30),Number.isInteger(d?.revision)?Math.max(1,d.revision):1,d?.required?1:0,
      JSON.stringify(d?.metadata && typeof d.metadata==="object"?d.metadata:{}),now
    ));
    database.prepare(`INSERT INTO project_revisions
      (id,project_workspace_id,version,change_summary,manifest_json,created_at)
      VALUES(?,?,?,?,?,?)`).run(randomUUID(),workspaceId,product.version,"Initial entitlement",product.manifestJson,now);
    database.exec("COMMIT");
  } catch(error) { try{database.exec("ROLLBACK");}catch{} throw error; }
  return getProjectWorkspaceByPurchaseId(input.purchaseId);
}

export function getProjectWorkspaceByPurchaseId(purchaseId:string) {
  return db().prepare(`SELECT pw.id,pw.product_id AS productId,pw.product_version_id AS productVersionId,
    pw.owner_user_id AS ownerUserId,pw.owner_workspace_id AS ownerWorkspaceId,pw.source_purchase_id AS sourcePurchaseId,
    pw.access_policy AS accessPolicy,pw.created_at AS createdAt,pw.updated_at AS updatedAt,
    p.slug,p.title,p.summary,v.version,v.validation_status AS validationStatus
    FROM project_workspaces pw JOIN project_products p ON p.id=pw.product_id
    JOIN project_product_versions v ON v.id=pw.product_version_id WHERE pw.source_purchase_id=?`).get(purchaseId) as any;
}

export function getMarketplaceProjectContext(projectWorkspaceId:string,userId:string) {
  const row=db().prepare(`SELECT pw.id,pw.owner_user_id AS ownerUserId,pw.owner_workspace_id AS ownerWorkspaceId,
    p.id AS productId,p.slug,p.title,p.summary,c.slug AS category,c.label AS categoryLabel,
    v.id AS productVersionId,v.version,v.validation_status AS validationStatus,v.manifest_json AS manifestJson,
    ap.instruction_version AS instructionVersion,ap.knowledge_scope_json AS knowledgeScopeJson,
    ap.capability_allowlist_json AS capabilityAllowlistJson,ap.config_json AS configJson
    FROM project_workspaces pw
    JOIN project_products p ON p.id=pw.product_id
    JOIN project_categories c ON c.id=p.category_id
    JOIN project_product_versions v ON v.id=pw.product_version_id
    JOIN project_assistant_profiles ap ON ap.project_workspace_id=pw.id
    WHERE pw.id=? AND pw.owner_user_id=? AND pw.access_policy='owner'`).get(projectWorkspaceId,userId) as any;
  if(!row) return undefined;
  return {
    ...row,
    manifest: JSON.parse(row.manifestJson || "{}"),
    knowledgeScope: JSON.parse(row.knowledgeScopeJson || "{}"),
    capabilityAllowlist: JSON.parse(row.capabilityAllowlistJson || "[]"),
    config: JSON.parse(row.configJson || "{}"),
  };
}

export function canAccessMarketplaceProjectWorkspace(projectWorkspaceId:string,userId:string) {
  const row=db().prepare("SELECT owner_user_id AS ownerUserId,owner_workspace_id AS ownerWorkspaceId,access_policy AS accessPolicy FROM project_workspaces WHERE id=?").get(projectWorkspaceId) as any;
  return Boolean(row && row.ownerUserId===userId && row.accessPolicy==="owner" && userHasWorkspaceAccess(userId,row.ownerWorkspaceId));
}
