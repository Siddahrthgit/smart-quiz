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
  if (version < 7) { db.close(); throw new Error("SHOP_MIGRATION_REQUIRED"); }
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


function mapProduct(row: any) {
  return {
    id: row.id, slug: row.slug, name: row.name, category: row.category, description: row.description,
    productType: row.product_type, fulfillmentStatus: row.fulfillment_status,
    price: { USD: row.price_usd_cents, NPR: row.price_npr_paisa },
    currencyUpdatedAt: row.currency_updated_at, sampleAvailable: Boolean(row.sample_asset_key),
    compatibility: parseJson(row.compatibility_json), limitations: parseJson(row.limitations_json),
    licenseSummary: row.license_summary, formats: parseJson(row.formats_json), deliveryTerms: row.delivery_terms, supportRefundTerms: row.support_refund_terms,
    status: row.status, assetKey: row.asset_key || null,
    sampleAssetKey: row.sample_asset_key || null, externalUrl: row.external_url || null,
  };
}

function publicProduct(row: any) {
  const product = mapProduct(row);
  const { assetKey: _assetKey, sampleAssetKey: _sampleAssetKey, externalUrl: _externalUrl, ...safe } = product;
  return safe;
}

export function getPublishedShopProduct(productId: string) {
  const db = openShopDatabase();
  try {
    const row = db.prepare("SELECT * FROM shop_products WHERE id=? AND status='published'").get(productId);
    return row ? publicProduct(row) : undefined;
  } finally { db.close(); }
}

export function getPublishedShopProductBySlug(slug: string) {
  const db = openShopDatabase();
  try {
    const row = db.prepare("SELECT * FROM shop_products WHERE slug=? AND status='published'").get(slug);
    return row ? publicProduct(row) : undefined;
  } finally { db.close(); }
}

export function getPublishedShopProductSampleAsset(slug: string) {
  const db = openShopDatabase();
  try {
    const row = db.prepare("SELECT sample_asset_key FROM shop_products WHERE slug=? AND status='published' AND sample_asset_key IS NOT NULL").get(slug);
    return row?.sample_asset_key as string | undefined;
  } finally { db.close(); }
}

export function listShopProductsForAdmin() {
  const db = openShopDatabase();
  try {
    return db.prepare("SELECT * FROM shop_products ORDER BY status,category,name").all().map(mapProduct);
  } finally { db.close(); }
}

function validatePublicationRequirements(product: any) {
  const missing: string[] = [];
  if (!product.name) missing.push("name");
  if (!product.category) missing.push("category");
  if (!product.description) missing.push("description");
  if (!product.sampleAssetKey) missing.push("sample/preview");
  if (!product.compatibilityJson || JSON.parse(product.compatibilityJson).length === 0) missing.push("compatibility");
  if (!product.limitationsJson || JSON.parse(product.limitationsJson).length === 0) missing.push("limitations");
  if (!product.licenseSummary) missing.push("licence/usage terms");
  if (!product.formatsJson || JSON.parse(product.formatsJson).length === 0) missing.push("formats");
  if (!product.deliveryTerms) missing.push("delivery terms");
  if (!product.supportRefundTerms) missing.push("support/refund terms");
  if (missing.length) throw new Error("Publication requirements missing: " + missing.join(", ") + ".");
}

function normalizeProductInput(input: any) {
  const productType = String(input.productType || "download");
  const fulfillmentStatus = String(input.fulfillmentStatus || "ready");
  const status = String(input.status || "draft");
  const formats = Array.isArray(input.formats) ? input.formats.filter((x:any)=>typeof x==="string" && x.trim()).map((x:any)=>x.trim()).slice(0,30) : [];
  const deliveryTerms = String(input.deliveryTerms || "").trim().slice(0,1000);
  const supportRefundTerms = String(input.supportRefundTerms || "").trim().slice(0,2000);
  const usd = Number(input.priceUsdCents);
  const npr = Number(input.priceNprPaisa);
  if (!/^[a-z0-9][a-z0-9-]{2,80}$/.test(String(input.slug || ""))) throw new Error("Invalid product slug.");
  if (!["download","license","external"].includes(productType)) throw new Error("Invalid product type.");
  if (!["ready","partner","external"].includes(fulfillmentStatus)) throw new Error("Invalid fulfillment status.");
  if (!["draft","published","paused"].includes(status)) throw new Error("Invalid product status.");
  if (!Number.isInteger(usd) || usd < 100 || usd > 200) throw new Error("Standard products must be priced from USD $1 to $2.");
  if (!Number.isInteger(npr) || npr <= 0) throw new Error("A positive NPR price is required.");
  const assetKey = input.assetKey ? String(input.assetKey) : null;
  const externalUrl = input.externalUrl ? String(input.externalUrl) : null;
  if (status === "published" && productType === "download" && (!assetKey || fulfillmentStatus !== "ready")) throw new Error("Published downloads require an authorized asset and ready fulfilment.");
  if (productType === "external" && !externalUrl) throw new Error("External products require an authorized external URL.");
  if (status === "published" && productType === "download" && !assetKey) throw new Error("Published downloads require an asset.");
  const result = {
    slug: String(input.slug), name: String(input.name || "").trim().slice(0,200),
    category: String(input.category || "").trim().slice(0,80),
    description: String(input.description || "").trim().slice(0,4000),
    productType, fulfillmentStatus, priceUsdCents: usd, priceNprPaisa: npr,
    currencyUpdatedAt: new Date().toISOString(), assetKey, externalUrl,
    sampleAssetKey: input.sampleAssetKey ? String(input.sampleAssetKey) : null,
    compatibilityJson: JSON.stringify(Array.isArray(input.compatibility) ? input.compatibility.filter((x:any)=>typeof x==="string").slice(0,30) : []),
    limitationsJson: JSON.stringify(Array.isArray(input.limitations) ? input.limitations.filter((x:any)=>typeof x==="string").slice(0,30) : []),
    licenseSummary: String(input.licenseSummary || "").trim().slice(0,1000),
    formatsJson: JSON.stringify(formats), deliveryTerms, supportRefundTerms, status,
  };
  if (status === "published") validatePublicationRequirements(result);
  return result;
}

export function createShopProduct(input: any) {
  const db = openShopDatabase();
  try {
    const p = normalizeProductInput(input);
    const nowValue = now();
    const id = randomUUID();
    db.prepare(`INSERT INTO shop_products
      (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,
       currency_updated_at,asset_key,external_url,sample_asset_key,compatibility_json,limitations_json,license_summary,formats_json,delivery_terms,support_refund_terms,status,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      id,p.slug,p.name,p.category,p.description,p.productType,p.fulfillmentStatus,p.priceUsdCents,p.priceNprPaisa,
      p.currencyUpdatedAt,p.assetKey,p.externalUrl,p.sampleAssetKey,p.compatibilityJson,p.limitationsJson,p.licenseSummary,p.formatsJson,p.deliveryTerms,p.supportRefundTerms,p.status,nowValue,nowValue
    );
    return getPublishedShopProduct(id) || listShopProductsForAdmin().find((x:any)=>x.id===id);
  } catch (error) {
    if (error instanceof Error && /UNIQUE/.test(error.message)) throw new Error("A product with this slug already exists.");
    throw error;
  } finally { db.close(); }
}

export function updateShopProduct(id: string, input: any) {
  const db = openShopDatabase();
  try {
    const current = db.prepare("SELECT * FROM shop_products WHERE id=?").get(id);
    if (!current) return undefined;
    const merged = normalizeProductInput({
      slug: input.slug ?? current.slug, name: input.name ?? current.name, category: input.category ?? current.category,
      description: input.description ?? current.description, productType: input.productType ?? current.product_type,
      fulfillmentStatus: input.fulfillmentStatus ?? current.fulfillment_status, priceUsdCents: input.priceUsdCents ?? current.price_usd_cents,
      priceNprPaisa: input.priceNprPaisa ?? current.price_npr_paisa, assetKey: input.assetKey ?? current.asset_key,
      externalUrl: input.externalUrl ?? current.external_url, sampleAssetKey: input.sampleAssetKey ?? current.sample_asset_key,
      compatibility: input.compatibility ?? parseJson(current.compatibility_json), limitations: input.limitations ?? parseJson(current.limitations_json),
      licenseSummary: input.licenseSummary ?? current.license_summary, formats: input.formats ?? parseJson(current.formats_json),
      deliveryTerms: input.deliveryTerms ?? current.delivery_terms, supportRefundTerms: input.supportRefundTerms ?? current.support_refund_terms,
      status: input.status ?? current.status,
    });
    db.prepare(`UPDATE shop_products SET slug=?,name=?,category=?,description=?,product_type=?,fulfillment_status=?,
      price_usd_cents=?,price_npr_paisa=?,currency_updated_at=?,asset_key=?,external_url=?,sample_asset_key=?,
      compatibility_json=?,limitations_json=?,license_summary=?,formats_json=?,delivery_terms=?,support_refund_terms=?,status=?,updated_at=? WHERE id=?`).run(
      merged.slug,merged.name,merged.category,merged.description,merged.productType,merged.fulfillmentStatus,
      merged.priceUsdCents,merged.priceNprPaisa,merged.currencyUpdatedAt,merged.assetKey,merged.externalUrl,merged.sampleAssetKey,
      merged.compatibilityJson,merged.limitationsJson,merged.licenseSummary,merged.formatsJson,merged.deliveryTerms,merged.supportRefundTerms,merged.status,now(),id
    );
    return db.prepare("SELECT * FROM shop_products WHERE id=?").get(id) ? mapProduct(db.prepare("SELECT * FROM shop_products WHERE id=?").get(id)) : undefined;
  } finally { db.close(); }
}

export function attachShopPayment(orderId: string, pidx: string) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const order = db.prepare("SELECT * FROM shop_orders WHERE id=? AND status='pending_payment'").get(orderId);
    if (!order || !pidx || order.payment_reference) { db.exec("ROLLBACK"); return undefined; }
    const duplicate = db.prepare("SELECT id FROM shop_orders WHERE payment_provider='khalti' AND payment_reference=? AND id<>?").get(pidx,orderId);
    if (duplicate) { db.exec("ROLLBACK"); return undefined; }
    const result = db.prepare("UPDATE shop_orders SET payment_provider='khalti',payment_reference=?,updated_at=? WHERE id=? AND status='pending_payment' AND payment_reference IS NULL").run(pidx,now(),orderId);
    if (Number(result.changes) !== 1) { db.exec("ROLLBACK"); return undefined; }
    db.exec("COMMIT");
    return db.prepare("SELECT * FROM shop_orders WHERE id=?").get(orderId);
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

export function attachShopStripeSession(orderId: string, sessionId: string) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const order = db.prepare("SELECT * FROM shop_orders WHERE id=? AND status='pending_payment'").get(orderId);
    if (!order || !sessionId || order.payment_reference) { db.exec("ROLLBACK"); return undefined; }
    const duplicate = db.prepare("SELECT id FROM shop_orders WHERE payment_provider='stripe' AND payment_reference=? AND id<>?").get(sessionId,orderId);
    if (duplicate) { db.exec("ROLLBACK"); return undefined; }
    const result = db.prepare("UPDATE shop_orders SET payment_provider='stripe',payment_reference=?,updated_at=? WHERE id=? AND status='pending_payment' AND payment_reference IS NULL").run(sessionId,now(),orderId);
    if (Number(result.changes) !== 1) { db.exec("ROLLBACK"); return undefined; }
    db.exec("COMMIT");
    return db.prepare("SELECT * FROM shop_orders WHERE id=?").get(orderId);
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

export function completeShopStripeOrder(orderId: string, sessionId: string, amountTotalMinor: number) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const order = db.prepare("SELECT * FROM shop_orders WHERE id=?").get(orderId);
    if (!order) { db.exec("ROLLBACK"); return undefined; }
    if (order.payment_provider !== "stripe" || order.payment_reference !== sessionId || order.currency !== "USD" || order.total_minor !== amountTotalMinor) { db.exec("ROLLBACK"); return undefined; }
    if (order.status === "paid" || order.status === "fulfilled") { db.exec("COMMIT"); return order; }
    if (order.status !== "pending_payment") { db.exec("ROLLBACK"); return undefined; }
    const paidAt=now();
    db.prepare("UPDATE shop_orders SET status='paid',paid_at=?,updated_at=? WHERE id=?").run(paidAt,paidAt,orderId);
    for(const item of db.prepare("SELECT * FROM shop_order_items WHERE order_id=?").all(orderId) as any[]){
      if(item.product_type_snapshot==="download" && item.asset_key_snapshot){
        const existing=db.prepare("SELECT id FROM shop_download_grants WHERE order_item_id=?").get(item.id);
        if(!existing) db.prepare(`INSERT INTO shop_download_grants
          (id,order_item_id,user_id,asset_key,max_downloads,download_count,expires_at,created_at)
          VALUES (?,?,?,?,20,0,?,?)`).run(randomUUID(),item.id,order.user_id,item.asset_key_snapshot,new Date(Date.now()+90*24*60*60*1000).toISOString(),paidAt);
      }
    }
    db.prepare("UPDATE shop_orders SET status='fulfilled',updated_at=? WHERE id=?").run(now(),orderId);
    db.exec("COMMIT");
    return db.prepare("SELECT * FROM shop_orders WHERE id=?").get(orderId);
  } catch(error){try{db.exec("ROLLBACK");}catch{}throw error;}
  finally{db.close();}
}

export function getPurchasedShopApp(userId: string, slug: string) {
  const db = openShopDatabase();
  try {
    const row = db.prepare(`SELECT o.id AS order_id,o.paid_at
      FROM shop_orders o
      JOIN shop_order_items oi ON oi.order_id=o.id
      JOIN shop_products p ON p.id=oi.product_id
      WHERE o.user_id=? AND o.status='fulfilled' AND p.slug=? AND p.product_type='license'
      ORDER BY o.paid_at DESC LIMIT 1`).get(userId, slug);
    return row ? { orderId: row.order_id, paidAt: row.paid_at } : undefined;
  } finally { db.close(); }
}

export function getShopOrderForUser(orderId: string, userId: string) {
  const db = openShopDatabase();
  try {
    const order = db.prepare("SELECT * FROM shop_orders WHERE id=? AND user_id=?").get(orderId,userId);
    if (!order) return undefined;
    return { ...withoutPrivateOrderFields(order), items: db.prepare("SELECT * FROM shop_order_items WHERE order_id=?").all(orderId).map(withoutPrivateAssetFields) };
  } finally { db.close(); }
}

export function findShopOrderByPidx(pidx: string) {
  const db = openShopDatabase();
  try { return db.prepare("SELECT * FROM shop_orders WHERE payment_provider='khalti' AND payment_reference=?").get(pidx); }
  finally { db.close(); }
}

export function completeShopKhaltiOrder(orderId: string, pidx: string, transactionId: string, amountMinor: number) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const order = db.prepare("SELECT * FROM shop_orders WHERE id=?").get(orderId);
    if (!order) { db.exec("ROLLBACK"); return undefined; }
    if (order.payment_provider !== "khalti" || order.payment_reference !== pidx ||
        order.currency !== "NPR" || order.total_minor !== amountMinor || !transactionId) {
      db.exec("ROLLBACK");
      return undefined;
    }
    if (order.status === "paid" || order.status === "fulfilled") {
      if (order.provider_transaction_id !== transactionId) { db.exec("ROLLBACK"); return undefined; }
      db.exec("COMMIT");
      return order;
    }
    if (order.status !== "pending_payment") { db.exec("ROLLBACK"); return undefined; }
    const paidAt = now();
    db.prepare("UPDATE shop_orders SET status='paid',provider_transaction_id=?,paid_at=?,updated_at=? WHERE id=?")
      .run(transactionId,paidAt,paidAt,orderId);
    for (const item of db.prepare("SELECT * FROM shop_order_items WHERE order_id=?").all(orderId) as any[]) {
      if (item.product_type_snapshot === "download" && item.asset_key_snapshot) {
        const existing = db.prepare("SELECT id FROM shop_download_grants WHERE order_item_id=?").get(item.id);
        if (!existing) db.prepare(`INSERT INTO shop_download_grants
          (id,order_item_id,user_id,asset_key,max_downloads,download_count,expires_at,created_at)
          VALUES (?,?,?,?,20,0,?,?)`).run(randomUUID(),item.id,order.user_id,item.asset_key_snapshot,
          new Date(Date.now()+90*24*60*60*1000).toISOString(),paidAt);
      }
    }
    db.prepare("UPDATE shop_orders SET status='fulfilled',updated_at=? WHERE id=?").run(now(),orderId);
    db.exec("COMMIT");
    return db.prepare("SELECT * FROM shop_orders WHERE id=?").get(orderId);
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

export function getShopDownloadGrant(grantId: string, userId: string) {
  const db = openShopDatabase();
  try {
    return db.prepare(`SELECT g.*,o.status AS order_status,oi.product_name_snapshot
      FROM shop_download_grants g JOIN shop_order_items oi ON oi.id=g.order_item_id
      JOIN shop_orders o ON o.id=oi.order_id
      WHERE g.id=? AND g.user_id=?`).get(grantId,userId);
  } finally { db.close(); }
}

export function incrementShopDownload(grantId: string, userId: string) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const grant = db.prepare("SELECT * FROM shop_download_grants WHERE id=? AND user_id=?").get(grantId,userId);
    if (!grant || grant.download_count >= grant.max_downloads || Date.parse(grant.expires_at) <= Date.now()) { db.exec("ROLLBACK"); return undefined; }
    db.prepare("UPDATE shop_download_grants SET download_count=download_count+1 WHERE id=?").run(grantId);
    const updated = db.prepare("SELECT * FROM shop_download_grants WHERE id=?").get(grantId);
    db.exec("COMMIT");
    return updated;
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}

function withoutPrivateOrderFields(order: any) {
  const { user_id: _userId, idempotency_key: _idempotencyKey, payment_reference: _paymentReference, provider_transaction_id: _providerTransactionId, ...safe } = order;
  return safe;
}

function withoutPrivateAssetFields(item: any) {
  const { asset_key_snapshot: _assetKeySnapshot, assetKey: _assetKey, ...safe } = item;
  return safe;
}

export function listShopOrdersForUser(userId: string) {
  const db = openShopDatabase();
  try {
    const orders = db.prepare("SELECT * FROM shop_orders WHERE user_id=? ORDER BY created_at DESC").all(userId);
    return orders.map((order:any)=>({...withoutPrivateOrderFields(order),items:db.prepare("SELECT * FROM shop_order_items WHERE order_id=?").all(order.id).map(withoutPrivateAssetFields)}));
  } finally { db.close(); }
}

export function createShopOrder(userId: string, currency: "NPR" | "USD", idempotencyKey: string, productId?: string, quantity = 1) {
  const db = openShopDatabase();
  try {
    db.exec("BEGIN IMMEDIATE");
    const existingOrder = db.prepare("SELECT * FROM shop_orders WHERE user_id=? AND idempotency_key=?").get(userId,idempotencyKey);
    if (existingOrder) {
      const existingItems = db.prepare("SELECT * FROM shop_order_items WHERE order_id=?").all(existingOrder.id);
      db.exec("COMMIT");
      return { ...withoutPrivateOrderFields(existingOrder), items: existingItems.map(withoutPrivateAssetFields), reused: true };
    }
    let cartId: string | null = null;
    let sourceItems: any[] = [];
    if (productId) {
      const product = db.prepare("SELECT * FROM shop_products WHERE id=? AND status='published' AND product_type IN ('download','license') AND fulfillment_status='ready'").get(productId);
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
    return { id, userId, cartId, status: "pending_payment", currency, subtotalMinor: total, taxMinor: 0, totalMinor: total, createdAt: timestamp, items: orderItems.map(withoutPrivateAssetFields), reused: false };
  } catch (error) { try { db.exec("ROLLBACK"); } catch {} throw error; }
  finally { db.close(); }
}
