import fs from "node:fs";
import path from "node:path";

declare const require: any;
const { DatabaseSync } = require("node:sqlite") as {
  DatabaseSync: new (file: string, options?: { readOnly?: boolean }) => any;
};

export type RuntimeStoreSnapshot = {
  users: any[];
  quizzes: any[];
  attempts: any[];
  uploadedDocuments: any[];
  spreadsheets: any[];
  workspaceMemberships: any[];
};

export type RuntimePaymentSnapshot = { orders: any[]; entitlements: any[] };

const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));

export function sqliteEnabled() {
  return (process.env.IIA_DATA_BACKEND || "json").trim().toLowerCase() === "sqlite";
}

function openDatabase() {
  if (!fs.existsSync(sqliteFile)) {
    throw new Error(`SQLite runtime selected but database does not exist at ${sqliteFile}. Run the controlled JSON-to-SQLite migration before switching the runtime backend.`);
  }
  const db = new DatabaseSync(sqliteFile);
  db.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return db;
}

function requireSchema(db: any) {
  const required = [
    "users","uploaded_documents","quizzes","attempts","workspaces",
    "workspace_memberships","spreadsheets","payment_orders","user_entitlements",
  ];
  const names = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((row: any) => row.name));
  for (const name of required) {
    if (!names.has(name)) throw new Error(`SQLite runtime schema is incomplete: missing table ${name}`);
  }
}

function json(value: unknown) { return JSON.stringify(value ?? null); }
function parse(value: unknown, fallback: any) {
  if (typeof value !== "string" || !value) return fallback;
  try { return JSON.parse(value); } catch { throw new Error("SQLite JSON column contains invalid JSON"); }
}

export function loadRuntimeStore(): RuntimeStoreSnapshot {
  const db = openDatabase();
  try {
    requireSchema(db);
    const users = db.prepare("SELECT id,name,email,password,created_at AS createdAt FROM users").all();
    const documents = db.prepare("SELECT id,filename,original_name AS originalName,mime_type AS mimeType,size,url,uploaded_at AS uploadedAt,extracted_text AS extractedText,pages_json AS pages,owner_user_id AS ownerUserId FROM uploaded_documents").all()
      .map((row: any) => ({ ...row, pages: parse(row.pages, undefined) }));
    const quizzes = db.prepare("SELECT id,title,description,questions_json AS questions,owner_user_id AS ownerUserId,source_document_id AS sourceDocumentId,created_at AS createdAt FROM quizzes").all()
      .map((row: any) => ({ ...row, questions: parse(row.questions, []) }));
    const attempts = db.prepare("SELECT id,user_id AS userId,quiz_id AS quizId,score,total_questions AS totalQuestions,percentage,passed,created_at AS createdAt FROM attempts").all()
      .map((row: any) => ({ ...row, passed: Boolean(row.passed) }));
    const workspaceMemberships = db.prepare("SELECT id,user_id AS userId,workspace_id AS workspaceId,role,created_at AS createdAt FROM workspace_memberships").all();
    const spreadsheets = db.prepare("SELECT id,name,owner_user_id AS ownerUserId,workspace_id AS workspaceId,sheets_json AS sheets,version,created_at AS createdAt,updated_at AS updatedAt,deleted,versions_json AS versions FROM spreadsheets").all()
      .map((row: any) => ({ ...row, sheets: parse(row.sheets, []), deleted: Boolean(row.deleted), versions: parse(row.versions, []) }));
    return { users, quizzes, attempts, uploadedDocuments: documents, spreadsheets, workspaceMemberships };
  } finally { db.close(); }
}

export function saveRuntimeStore(snapshot: RuntimeStoreSnapshot) {
  const db = openDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");

    // This snapshot is a compatibility adapter for the legacy in-memory store.
    // Never clear parent tables here: projects, jobs, artifacts and other newer
    // domain records reference users/workspaces and must survive legacy writes.
    const insertUser = db.prepare(`
      INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        name=excluded.name,email=excluded.email,password=excluded.password,created_at=excluded.created_at
    `);
    const insertDocument = db.prepare(`
      INSERT INTO uploaded_documents (id,filename,original_name,mime_type,size,url,uploaded_at,extracted_text,pages_json,owner_user_id)
      VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        filename=excluded.filename,original_name=excluded.original_name,mime_type=excluded.mime_type,
        size=excluded.size,url=excluded.url,uploaded_at=excluded.uploaded_at,
        extracted_text=excluded.extracted_text,pages_json=excluded.pages_json,owner_user_id=excluded.owner_user_id
    `);
    const insertQuiz = db.prepare(`
      INSERT INTO quizzes (id,title,description,questions_json,owner_user_id,source_document_id,created_at)
      VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,description=excluded.description,questions_json=excluded.questions_json,
        owner_user_id=excluded.owner_user_id,source_document_id=excluded.source_document_id,created_at=excluded.created_at
    `);
    const insertAttempt = db.prepare(`
      INSERT INTO attempts (id,user_id,quiz_id,score,total_questions,percentage,passed,created_at)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        user_id=excluded.user_id,quiz_id=excluded.quiz_id,score=excluded.score,
        total_questions=excluded.total_questions,percentage=excluded.percentage,
        passed=excluded.passed,created_at=excluded.created_at
    `);
    const insertWorkspace = db.prepare(`
      INSERT INTO workspaces (id,created_at) VALUES (?,?)
      ON CONFLICT(id) DO NOTHING
    `);
    const insertMembership = db.prepare(`
      INSERT INTO workspace_memberships (id,user_id,workspace_id,role,created_at)
      VALUES (?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        user_id=excluded.user_id,workspace_id=excluded.workspace_id,role=excluded.role,created_at=excluded.created_at
    `);
    const insertSpreadsheet = db.prepare(`
      INSERT INTO spreadsheets (id,name,owner_user_id,workspace_id,sheets_json,version,created_at,updated_at,deleted,versions_json)
      VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        name=excluded.name,owner_user_id=excluded.owner_user_id,workspace_id=excluded.workspace_id,
        sheets_json=excluded.sheets_json,version=excluded.version,created_at=excluded.created_at,
        updated_at=excluded.updated_at,deleted=excluded.deleted,versions_json=excluded.versions_json
    `);

    for (const u of snapshot.users) insertUser.run(u.id,u.name,u.email,u.password,u.createdAt ?? null);
    for (const d of snapshot.uploadedDocuments) insertDocument.run(d.id,d.filename,d.originalName,d.mimeType,d.size,d.url,d.uploadedAt,d.extractedText ?? null,d.pages ? json(d.pages) : null,d.ownerUserId ?? null);
    for (const q of snapshot.quizzes) insertQuiz.run(q.id,q.title,q.description,json(q.questions ?? []),q.ownerUserId ?? null,(q.sourceDocumentId || null),q.createdAt ?? null);
    for (const a of snapshot.attempts) insertAttempt.run(a.id,a.userId,a.quizId,a.score,a.totalQuestions,a.percentage,a.passed ? 1 : 0,a.createdAt);

    const workspaceDates = new Map<string,string>();
    for (const m of snapshot.workspaceMemberships) workspaceDates.set(m.workspaceId,m.createdAt || new Date().toISOString());
    for (const s of snapshot.spreadsheets) workspaceDates.set(s.workspaceId,s.createdAt || new Date().toISOString());
    for (const [id,createdAt] of workspaceDates) insertWorkspace.run(id,createdAt);
    for (const m of snapshot.workspaceMemberships) insertMembership.run(m.id,m.userId,m.workspaceId,m.role,m.createdAt);
    for (const s of snapshot.spreadsheets) insertSpreadsheet.run(s.id,s.name,s.ownerUserId,s.workspaceId,json(s.sheets ?? []),s.version,s.createdAt,s.updatedAt,s.deleted ? 1 : 0,json(s.versions ?? []));
    db.exec("COMMIT");
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch {}
    throw error;
  } finally { db.close(); }
}

export function loadRuntimePayments(): RuntimePaymentSnapshot {
  const db = openDatabase();
  try {
    requireSchema(db);
    const orders = db.prepare("SELECT id,user_id AS userId,provider,plan_key AS planKey,amount,currency,purchase_order_id AS purchaseOrderId,pidx,payment_url AS paymentUrl,transaction_id AS transactionId,status,created_at AS createdAt,updated_at AS updatedAt FROM payment_orders").all();
    const entitlements = db.prepare("SELECT user_id AS userId,plan_key AS planKey,starts_at AS startsAt,expires_at AS expiresAt,source_order_id AS sourceOrderId,updated_at AS updatedAt FROM user_entitlements").all();
    return { orders, entitlements };
  } finally { db.close(); }
}

export function saveRuntimePayments(snapshot: RuntimePaymentSnapshot) {
  const db = openDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    // Snapshot compatibility writes must never erase payment rows that were
    // created by another request/process after the snapshot was loaded.
    const order = db.prepare(`INSERT INTO payment_orders
      (id,user_id,provider,plan_key,amount,currency,purchase_order_id,pidx,payment_url,transaction_id,status,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        user_id=excluded.user_id,provider=excluded.provider,plan_key=excluded.plan_key,
        amount=excluded.amount,currency=excluded.currency,purchase_order_id=excluded.purchase_order_id,
        pidx=excluded.pidx,payment_url=excluded.payment_url,transaction_id=excluded.transaction_id,
        status=excluded.status,created_at=excluded.created_at,updated_at=excluded.updated_at`);
    const entitlement = db.prepare(`INSERT INTO user_entitlements
      (user_id,plan_key,starts_at,expires_at,source_order_id,updated_at) VALUES (?,?,?,?,?,?)
      ON CONFLICT(user_id,plan_key) DO UPDATE SET
        starts_at=excluded.starts_at,expires_at=excluded.expires_at,
        source_order_id=excluded.source_order_id,updated_at=excluded.updated_at`);
    for (const o of snapshot.orders) order.run(o.id,o.userId,o.provider,o.planKey,o.amount,o.currency,o.purchaseOrderId,o.pidx ?? null,o.paymentUrl ?? null,o.transactionId ?? null,o.status,o.createdAt,o.updatedAt);
    for (const e of snapshot.entitlements) entitlement.run(e.userId,e.planKey,e.startsAt,e.expiresAt,e.sourceOrderId,e.updatedAt);
    db.exec("COMMIT");
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch {}
    throw error;
  } finally { db.close(); }
}

export type RuntimePaymentOrderInput = {
  id: string; userId: string; provider: "khalti"; planKey: "iia_unlimited"; amount: number;
  currency: "NPR"; purchaseOrderId: string; status: "creating"; createdAt: string; updatedAt: string;
};

function paymentOrderSelect() {
  return "SELECT id,user_id AS userId,provider,plan_key AS planKey,amount,currency,purchase_order_id AS purchaseOrderId,pidx,payment_url AS paymentUrl,transaction_id AS transactionId,status,created_at AS createdAt,updated_at AS updatedAt FROM payment_orders";
}

function entitlementSelect() {
  return "SELECT user_id AS userId,plan_key AS planKey,starts_at AS startsAt,expires_at AS expiresAt,source_order_id AS sourceOrderId,updated_at AS updatedAt FROM user_entitlements";
}

/** Payment writes use row-level transactions; never rewrite the complete payment ledger. */
export function createRuntimePaymentOrder(order: RuntimePaymentOrderInput) {
  const db = openDatabase();
  try {
    db.prepare("INSERT INTO payment_orders (id,user_id,provider,plan_key,amount,currency,purchase_order_id,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .run(order.id,order.userId,order.provider,order.planKey,order.amount,order.currency,order.purchaseOrderId,order.status,order.createdAt,order.updatedAt);
    return db.prepare(paymentOrderSelect() + " WHERE id=?").get(order.id);
  } finally { db.close(); }
}

export function getRuntimePaymentOrderById(orderId: string) {
  const db=openDatabase(); try { return db.prepare(paymentOrderSelect() + " WHERE id=?").get(orderId); } finally { db.close(); }
}

export function getRuntimePaymentOrderByPidx(pidx: string) {
  const db=openDatabase(); try { return db.prepare(paymentOrderSelect() + " WHERE provider='khalti' AND pidx=?").get(pidx); } finally { db.close(); }
}

export function getRuntimePaymentOrderForUser(orderId: string,userId: string) {
  const db=openDatabase(); try { return db.prepare(paymentOrderSelect() + " WHERE id=? AND user_id=?").get(orderId,userId); } finally { db.close(); }
}

export function getRuntimeUserEntitlement(userId: string) {
  const db=openDatabase(); try { return db.prepare(entitlementSelect() + " WHERE user_id=? AND plan_key='iia_unlimited'").get(userId); } finally { db.close(); }
}

export function attachRuntimeKhaltiCheckout(orderId: string,pidx: string,paymentUrl: string) {
  const db=openDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const result=db.prepare(`UPDATE payment_orders SET pidx=?,payment_url=?,status='pending',updated_at=?
      WHERE id=? AND status='creating'
      AND NOT EXISTS (SELECT 1 FROM payment_orders WHERE pidx=? AND id<>?)`)
      .run(pidx,paymentUrl,new Date().toISOString(),orderId,pidx,orderId);
    if (!result.changes) { db.exec("COMMIT"); return undefined; }
    const order=db.prepare(paymentOrderSelect() + " WHERE id=?").get(orderId);
    db.exec("COMMIT");
    return order;
  } catch(error) {
    try { db.exec("ROLLBACK"); } catch {}
    throw error;
  } finally { db.close(); }
}

export function markRuntimeKhaltiOrderFailed(orderId: string,verificationFailure=false) {
  const db=openDatabase();
  try {
    db.prepare("UPDATE payment_orders SET status=?,updated_at=? WHERE id=? AND status<>'completed'")
      .run(verificationFailure ? "verification_failed" : "failed",new Date().toISOString(),orderId);
    return db.prepare(paymentOrderSelect() + " WHERE id=?").get(orderId);
  } finally { db.close(); }
}

export function completeRuntimeKhaltiOrder(orderId: string,transactionId: string|undefined,expectedAmount: number | number[]) {
  const acceptedAmounts=Array.isArray(expectedAmount) ? expectedAmount : [expectedAmount];
  const db=openDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const order=db.prepare(paymentOrderSelect() + " WHERE id=?").get(orderId);
    if (!order) { db.exec("COMMIT"); return undefined; }
    if (order.status==="completed") {
      const existing=db.prepare(entitlementSelect() + " WHERE user_id=? AND plan_key='iia_unlimited'").get(order.userId);
      db.exec("COMMIT");
      return existing;
    }
    if (order.status!=="pending" || !order.pidx || !acceptedAmounts.includes(order.amount)) {
      db.exec("COMMIT");
      return undefined;
    }

    const now=Date.now();
    const existing=db.prepare(entitlementSelect() + " WHERE user_id=? AND plan_key='iia_unlimited'").get(order.userId);
    const existingExpiry=existing ? Date.parse(existing.expiresAt) : 0;
    const extensionStart=Math.max(now,Number.isFinite(existingExpiry) ? existingExpiry : 0);
    const startsAt=existing && existingExpiry>now ? existing.startsAt : new Date(now).toISOString();
    const updatedAt=new Date(now).toISOString();
    const expiresAt=new Date(extensionStart+30*24*60*60*1000).toISOString();

    const amountPlaceholders=acceptedAmounts.map(() => "?").join(",");
    const update=db.prepare(`UPDATE payment_orders SET status='completed',transaction_id=?,updated_at=?
      WHERE id=? AND status='pending' AND pidx IS NOT NULL AND amount IN (${amountPlaceholders})`)
      .run(transactionId ?? null,updatedAt,orderId,...acceptedAmounts);
    if (update.changes!==1) {
      db.exec("ROLLBACK");
      return undefined;
    }

    db.prepare(`INSERT INTO user_entitlements (user_id,plan_key,starts_at,expires_at,source_order_id,updated_at)
      VALUES (?,'iia_unlimited',?,?,?,?)
      ON CONFLICT(user_id,plan_key) DO UPDATE SET
        starts_at=excluded.starts_at,expires_at=excluded.expires_at,
        source_order_id=excluded.source_order_id,updated_at=excluded.updated_at`)
      .run(order.userId,startsAt,expiresAt,orderId,updatedAt);
    const entitlement=db.prepare(entitlementSelect() + " WHERE user_id=? AND plan_key='iia_unlimited'").get(order.userId);
    db.exec("COMMIT");
    return entitlement;
  } catch(error) {
    try { db.exec("ROLLBACK"); } catch {}
    throw error;
  } finally { db.close(); }
}
