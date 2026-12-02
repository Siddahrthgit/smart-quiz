import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  attachRuntimeKhaltiCheckout,
  completeRuntimeKhaltiOrder,
  createRuntimePaymentOrder,
  getRuntimePaymentOrderByPidx,
  getRuntimePaymentOrderForUser,
  getRuntimeUserEntitlement,
  loadRuntimePayments,
  markRuntimeKhaltiOrderFailed,
  saveRuntimePayments,
  sqliteEnabled,
} from "./sqlite.runtime";

export const IIA_PRO_AMOUNT = 50000;

export type KhaltiOrderStatus = "creating" | "pending" | "completed" | "failed" | "verification_failed";
export type KhaltiPaymentOrder = {
  id: string;
  userId: string;
  provider: "khalti";
  planKey: "iia_unlimited";
  amount: number;
  currency: "NPR";
  purchaseOrderId: string;
  pidx?: string;
  paymentUrl?: string;
  transactionId?: string;
  status: KhaltiOrderStatus;
  createdAt: string;
  updatedAt: string;
};
export type UserEntitlement = {
  userId: string;
  planKey: "iia_unlimited";
  startsAt: string;
  expiresAt: string;
  sourceOrderId: string;
  updatedAt: string;
};

type PaymentSnapshot = { orders: KhaltiPaymentOrder[]; entitlements: UserEntitlement[] };

const dataFile = path.resolve(process.env.PAYMENTS_DATA_FILE || path.join(process.cwd(), "data", "payments.json"));

function persist(snapshot: PaymentSnapshot) {
  if (sqliteEnabled()) {
    saveRuntimePayments(snapshot);
    return;
  }
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  const temporaryFile = `${dataFile}.${process.pid}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(snapshot, null, 2), { mode: 0o600 });
  fs.renameSync(temporaryFile, dataFile);
}

function loadSnapshot(): PaymentSnapshot {
  if (sqliteEnabled()) {
    return loadRuntimePayments() as PaymentSnapshot;
  }
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  if (!fs.existsSync(dataFile)) {
    const empty: PaymentSnapshot = { orders: [], entitlements: [] };
    persist(empty);
    return empty;
  }
  const parsed = JSON.parse(fs.readFileSync(dataFile, "utf8")) as Partial<PaymentSnapshot>;
  if (!Array.isArray(parsed.orders) || !Array.isArray(parsed.entitlements)) {
    throw new Error(`Cannot load payment ledger from ${dataFile}: invalid data shape`);
  }
  return { orders: parsed.orders, entitlements: parsed.entitlements };
}

const initial = loadSnapshot();
export const paymentOrders: KhaltiPaymentOrder[] = initial.orders;
export const userEntitlements: UserEntitlement[] = initial.entitlements;

function save() {
  if (!sqliteEnabled()) persist({ orders: paymentOrders, entitlements: userEntitlements });
}

function refreshSqliteCache() {
  if (!sqliteEnabled()) return;
  const snapshot = loadRuntimePayments() as PaymentSnapshot;
  paymentOrders.splice(0, paymentOrders.length, ...snapshot.orders);
  userEntitlements.splice(0, userEntitlements.length, ...snapshot.entitlements);
}

export function createKhaltiOrder(userId: string, amount = IIA_PRO_AMOUNT): KhaltiPaymentOrder {
  const now = new Date().toISOString();
  const id = randomUUID();
  const order: KhaltiPaymentOrder = {
    id, userId, provider: "khalti", planKey: "iia_unlimited", amount, currency: "NPR",
    purchaseOrderId: `IIA-${id}`, status: "creating", createdAt: now, updatedAt: now,
  };
  if (sqliteEnabled()) {
    const created = createRuntimePaymentOrder({ ...order, status: "creating" }) as KhaltiPaymentOrder;
    refreshSqliteCache();
    return created;
  }
  paymentOrders.unshift(order);
  save();
  return order;
}

export function attachKhaltiCheckout(orderId: string, pidx: string, paymentUrl: string) {
  if (sqliteEnabled()) {
    const attached = attachRuntimeKhaltiCheckout(orderId, pidx, paymentUrl) as KhaltiPaymentOrder | undefined;
    refreshSqliteCache();
    return attached;
  }
  const order = paymentOrders.find((item) => item.id === orderId);
  if (!order || order.status !== "creating" || paymentOrders.some((item) => item.id !== orderId && item.pidx === pidx)) return undefined;
  order.pidx = pidx;
  order.paymentUrl = paymentUrl;
  order.status = "pending";
  order.updatedAt = new Date().toISOString();
  save();
  return order;
}

export function markKhaltiOrderFailed(orderId: string, verificationFailure = false) {
  if (sqliteEnabled()) {
    const updated = markRuntimeKhaltiOrderFailed(orderId, verificationFailure) as KhaltiPaymentOrder | undefined;
    refreshSqliteCache();
    return updated;
  }
  const order = paymentOrders.find((item) => item.id === orderId);
  if (!order || order.status === "completed") return order;
  order.status = verificationFailure ? "verification_failed" : "failed";
  order.updatedAt = new Date().toISOString();
  save();
  return order;
}

export function findKhaltiOrderByPidx(pidx: string) {
  if (sqliteEnabled()) return getRuntimePaymentOrderByPidx(pidx) as KhaltiPaymentOrder | undefined;
  return paymentOrders.find((order) => order.provider === "khalti" && order.pidx === pidx);
}

export function findKhaltiOrderForUser(orderId: string, userId: string) {
  if (sqliteEnabled()) return getRuntimePaymentOrderForUser(orderId, userId) as KhaltiPaymentOrder | undefined;
  return paymentOrders.find((order) => order.id === orderId && order.userId === userId);
}

export function getUserEntitlement(userId: string) {
  if (sqliteEnabled()) return getRuntimeUserEntitlement(userId) as UserEntitlement | undefined;
  return userEntitlements.find((entitlement) => entitlement.userId === userId && entitlement.planKey === "iia_unlimited");
}

export function hasActiveEntitlement(userId: string, now = Date.now()) {
  const entitlement = getUserEntitlement(userId);
  return Boolean(entitlement && Date.parse(entitlement.expiresAt) > now);
}

/**
 * SQLite fulfilment is serialized in a BEGIN IMMEDIATE transaction and is
 * idempotent across API processes. JSON mode remains for local compatibility
 * and is not safe for multi-process production use.
 */
export function completeKhaltiOrder(orderId: string, transactionId?: string) {
  if (sqliteEnabled()) {
    const entitlement = completeRuntimeKhaltiOrder(orderId, transactionId, [IIA_PRO_AMOUNT, 150000, 120000]) as UserEntitlement | undefined;
    refreshSqliteCache();
    return entitlement;
  }

  const order = paymentOrders.find((item) => item.id === orderId);
  if (!order) return undefined;
  if (order.status === "completed") return getUserEntitlement(order.userId);
  if (order.status !== "pending" || !order.pidx || ![IIA_PRO_AMOUNT, 150000, 120000].includes(order.amount)) return undefined;

  const now = Date.now();
  const existing = getUserEntitlement(order.userId);
  const existingExpiry = existing ? Date.parse(existing.expiresAt) : 0;
  const extensionStart = Math.max(now, Number.isFinite(existingExpiry) ? existingExpiry : 0);
  const startsAt = existing && existingExpiry > now ? existing.startsAt : new Date(now).toISOString();
  const expiresAt = new Date(extensionStart + 30 * 24 * 60 * 60 * 1000).toISOString();
  const entitlement: UserEntitlement = {
    userId: order.userId,
    planKey: "iia_unlimited",
    startsAt,
    expiresAt,
    sourceOrderId: order.id,
    updatedAt: new Date(now).toISOString(),
  };

  if (existing) Object.assign(existing, entitlement);
  else userEntitlements.push(entitlement);

  order.status = "completed";
  order.transactionId = transactionId;
  order.updatedAt = new Date(now).toISOString();
  save();
  return entitlement;
}
