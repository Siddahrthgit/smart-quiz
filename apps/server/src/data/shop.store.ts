import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

declare const require: any;
const { DatabaseSync } = require("node:sqlite") as { DatabaseSync: new (file: string) => any };
const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));

function openShopDatabase() {
  if (!fs.existsSync(sqliteFile)) throw new Error("SHOP_DATABASE_NOT_READY");
  const db = new DatabaseSync(sqliteFile);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000");
  const version = Number(db.prepare("PRAGMA user_version").get().user_version);
  if (version < 5) { db.close(); throw new Error("SHOP_MIGRATION_REQUIRED"); }
  return db;
}

function now() { return new Date().toISOString(); }
function parseJson(value: unknown): unknown[] {
  if (typeof value !== "string") return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

export function listPublishedShopProducts(category?: string) {
  const db = openShopDatabase();
  try {
    const rows = category && category !== "All"
      ? db.prepare("SELECT * FROM shop_products WHERE status='published' AND category=? ORDER BY name").all(category)
      : db.prepare("SELECT * FROM shop_products WHERE status='published' ORDER BY category,name").all();
    return rows.map((row: any) => ({
      id: row.id, slug: row.slug, name: row.name, category: row.category, description: row.description,
      productType: row.product_type, fulfillmentStatus: row.fulfillment_status,
      price: { USD: row.price_usd_cents, NPR: row.price_npr_paisa },
      currencyUpdatedAt: row.currency_updated_at, sampleAvailable: Boolean(row.sample_asset_key),
      compatibility: parseJson(row.compatibility_json), limitations: parseJson(row.limitations_json),
      licenseSummary: row.license_summary,
    }));
  } finally { db.close(); }
}

function activeCart(db: any, userId: string) {
  let cart = db.prepare("SELECT * FROM shopping_carts WHERE user_id=? AND status='active'").get(userId);
  if (!cart) {
    const timestamp = now();
    const id = randomUUID();
    db.prepare("INSERT INTO shopping_carts (id,user_id,status,created_at,updated_at) VALUES (?,?,'active',?,?)").run(id,userId,timestamp,timestamp);
    cart = db.prepare("SELECT * FROM shopping_carts WHERE id=?").get(id);
  }
  return cart;
}

function cartSnapshot(db: any, cartId: string) {
  const items = db.prepare(`SELECT ci.id AS cartItemId,ci.quantity,p.id AS productId,p.slug,p.name,p.category,
    p.product_type AS productType,p.fulfillment_status AS fulfillmentStatus,
    p.price_usd_cents AS priceUsdCents,p.price_npr_paisa AS priceNprPaisa
    FROM shopping_cart_items ci JOIN shop_products p ON p.id=ci.product_id
    WHERE ci.cart_id=? AND p.status='published' ORDER BY p.name`).all(cartId);
  return {
    items: items.map((item: any) => ({
      cartItemId: item.cartItemId, productId: item.productId, slug: item.slug, name: item.name,
      category: item.category, productType: item.productType, fulfillmentStatus: item.fulfillmentStatus,
      quantity: item.quantity, unitPrice: { USD: item.priceUsdCents, NPR: item.priceNprPaisa },
      lineTotal: { USD: item.priceUsdCents * item.quantity, NPR: item.priceNprPaisa * item.quantity },
    })),
    count: items.reduce((sum: number, item: any) => sum + item.quantity, 0),
    subtotal: {
      USD: items.reduce((sum: number, item: any) => sum + item.priceUsdCents * item.quantity, 0),
      NPR: items.reduce((sum: number, item: any) => sum + item.priceNprPaisa * item.quantity, 0),
    },
  };
}

export function getShopCart(userId: string) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const cart = activeCart(db,userId);
    const result = { cartId: cart.id, ...cartSnapshot(db,cart.id) };
    db.exec("COMMIT");
    return result;
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

export function addShopCartItem(userId: string, productId: string, quantity: number) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const product = db.prepare("SELECT id FROM shop_products WHERE id=? AND status='published' AND product_type='download' AND fulfillment_status='ready'").get(productId);
    if (!product) { db.exec("ROLLBACK"); return undefined; }
    const cart = activeCart(db,userId);
    const existing = db.prepare("SELECT id,quantity FROM shopping_cart_items WHERE cart_id=? AND product_id=?").get(cart.id,productId);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > 10) { db.exec("ROLLBACK"); throw new Error("CART_QUANTITY_LIMIT"); }
    if (existing) db.prepare("UPDATE shopping_cart_items SET quantity=?,updated_at=? WHERE id=?").run(nextQuantity,now(),existing.id);
    else db.prepare("INSERT INTO shopping_cart_items (id,cart_id,product_id,quantity,created_at,updated_at) VALUES (?,?,?,?,?,?)").run(randomUUID(),cart.id,productId,quantity,now(),now());
    db.prepare("UPDATE shopping_carts SET updated_at=? WHERE id=?").run(now(),cart.id);
    const result = { cartId: cart.id, ...cartSnapshot(db,cart.id) };
    db.exec("COMMIT");
    return result;
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

export function updateShopCartItem(userId: string, itemId: string, quantity: number) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const item = db.prepare(`SELECT ci.id,ci.cart_id FROM shopping_cart_items ci
      JOIN shopping_carts c ON c.id=ci.cart_id WHERE ci.id=? AND c.user_id=? AND c.status='active'`).get(itemId,userId);
    if (!item) { db.exec("ROLLBACK"); return undefined; }
    if (quantity === 0) db.prepare("DELETE FROM shopping_cart_items WHERE id=?").run(itemId);
    else db.prepare("UPDATE shopping_cart_items SET quantity=?,updated_at=? WHERE id=?").run(quantity,now(),itemId);
    db.prepare("UPDATE shopping_carts SET updated_at=? WHERE id=?").run(now(),item.cart_id);
    const result = { cartId: item.cart_id, ...cartSnapshot(db,item.cart_id) };
    db.exec("COMMIT");
    return result;
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

export function removeShopCartItem(userId: string, itemId: string) {
  return updateShopCartItem(userId,itemId,0);
}

export function createShopOrder(userId: string, currency: "NPR" | "USD", idempotencyKey: string, productId?: string, quantity = 1) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const existingOrder = db.prepare("SELECT * FROM shop_orders WHERE user_id=? AND idempotency_key=?").get(userId,idempotencyKey);
    if (existingOrder) {
      const existingItems = db.prepare("SELECT * FROM shop_order_items WHERE order_id=?").all(existingOrder.id);
      db.exec("COMMIT");
      return { ...existingOrder, items: existingItems, reused: true };
    }
    let cartId: string | null = null;
    let sourceItems: any[] = [];
    if (productId) {
      const product = db.prepare("SELECT * FROM shop_products WHERE id=? AND status='published' AND product_type='download' AND fulfillment_status='ready'").get(productId);
      if (!product) { db.exec("ROLLBACK"); return undefined; }
      sourceItems = [{ ...product, quantity }];
    } else {
      const cart = db.prepare("SELECT * FROM shopping_carts WHERE user_id=? AND status='active'").get(userId);
      if (!cart) { db.exec("ROLLBACK"); return undefined; }
      cartId = cart.id;
      sourceItems = db.prepare(`SELECT p.*,ci.quantity FROM shopping_cart_items ci
        JOIN shop_products p ON p.id=ci.product_id WHERE ci.cart_id=? AND p.status='published' AND p.product_type='download' AND p.fulfillment_status='ready'`).all(cart.id);
    }
    if (!sourceItems.length) { db.exec("ROLLBACK"); return undefined; }
    const total = sourceItems.reduce((sum: number, item: any) => {
      const unit = currency === "NPR" ? item.price_npr_paisa : item.price_usd_cents;
      return sum + unit * item.quantity;
    },0);
    const id = randomUUID(), timestamp = now();
    db.prepare(`INSERT INTO shop_orders
      (id,user_id,cart_id,status,currency,subtotal_minor,tax_minor,total_minor,idempotency_key,created_at,updated_at)
      VALUES (?,?,?,'pending_payment',?,?,0,?,?,?,?)`).run(id,userId,cartId,currency,total,total,idempotencyKey,timestamp,timestamp);
    const insert = db.prepare(`INSERT INTO shop_order_items
      (id,order_id,product_id,product_name_snapshot,product_type_snapshot,asset_key_snapshot,
       license_summary_snapshot,quantity,unit_amount_minor,line_total_minor)
      VALUES (?,?,?,?,?,?,?,?,?,?)`);
    const orderItems = sourceItems.map((item: any) => {
      const unit = currency === "NPR" ? item.price_npr_paisa : item.price_usd_cents;
      const lineTotal = unit * item.quantity;
      const orderItem = { id: randomUUID(), productId: item.id, name: item.name, productType: item.product_type, assetKey: item.asset_key, licenseSummary: item.license_summary, quantity: item.quantity, unitAmountMinor: unit, lineTotalMinor: lineTotal };
      insert.run(orderItem.id,id,item.id,item.name,item.product_type,item.asset_key,item.license_summary,item.quantity,unit,lineTotal);
      return orderItem;
    });
    if (cartId) db.prepare("UPDATE shopping_carts SET status='checked_out',updated_at=? WHERE id=?").run(timestamp,cartId);
    db.exec("COMMIT");
    return { id, userId, cartId, status: "pending_payment", currency, subtotalMinor: total, taxMinor: 0, totalMinor: total, createdAt: timestamp, items: orderItems, reused: false };
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}
