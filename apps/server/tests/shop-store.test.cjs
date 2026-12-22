const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

test("Dia4AI cart is user-scoped, persists quantities and creates idempotent currency-specific order snapshots", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "dia-shop-store-"));
  const database = path.join(directory, "shop.sqlite");
  const db = new DatabaseSync(database);
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY);
    CREATE TABLE migration_metadata (id INTEGER PRIMARY KEY, schema_version INTEGER NOT NULL);
    INSERT INTO migration_metadata (id,schema_version) VALUES (1,5);
    INSERT INTO users (id) VALUES ('user-a'),('user-b');
    CREATE TABLE jobs (
      id TEXT PRIMARY KEY, status TEXT NOT NULL, attempt INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 3, available_at TEXT, failure_code TEXT,
      failure_message TEXT, worker_id TEXT, claim_token TEXT, lease_expires_at TEXT,
      updated_at TEXT
    );
    PRAGMA user_version=5;
  `);
  db.close();

  const migrationEnv = { ...process.env, SQLITE_DATA_FILE: database };
  execFileSync(process.execPath, [path.join(__dirname,"../scripts/migrate-sqlite-v6.cjs")], {
    env: migrationEnv, stdio: "pipe",
  });
  execFileSync(process.execPath, [path.join(__dirname,"../scripts/migrate-sqlite-v7.cjs")], {
    env: migrationEnv, stdio: "pipe",
  });
  const seed = new DatabaseSync(database);
  seed.prepare(`INSERT INTO shop_products
    (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,sample_asset_key,compatibility_json,limitations_json,license_summary,formats_json,delivery_terms,support_refund_terms,status,created_at,updated_at)
    VALUES (?,?,?,?,?,'download','ready',150,20500,?, ?,NULL,'["PDF","ZIP"]','[]','[]','Personal use','PDF delivery within 5 minutes','Email support; refund before download','published',?,?)`)
    .run("product-a","product-a","Verified workbook","Engineering","Real downloadable workbook","2026-12-01T00:00:00Z","products/workbook.zip","2026-12-01T00:00:00Z","2026-12-01T00:00:00Z");
  seed.prepare(`INSERT INTO shop_products
    (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,sample_asset_key,compatibility_json,limitations_json,license_summary,formats_json,delivery_terms,support_refund_terms,status,created_at,updated_at)
    VALUES (?,?,?,?,?,'license','ready',200,27500,?,NULL,'samples/civil-qa-qc.pdf','["Web browser"]','["Engineering review required"]','Single-user app licence','Web app','Access after verified payment','Support by email; refunds reviewed before app use','published',?,?)`)
    .run("app-license","civil-qa-qc-workbench","Civil QA/QC Workbench","Engineering & construction","QA/QC app workspace","2026-12-01T00:00:00Z","2026-12-01T00:00:00Z","2026-12-01T00:00:00Z");
  seed.close();

  const previous = process.env.SQLITE_DATA_FILE;
  process.env.SQLITE_DATA_FILE = database;
  const modulePath = require.resolve("../dist/data/shop.store.js");
  delete require.cache[modulePath];
  const shop = require(modulePath);
  try {
    const draft = shop.createShopProduct({
      slug:"draft-product",name:"Draft product",category:"Engineering",description:"Created before upload",
      productType:"download",fulfillmentStatus:"ready",priceUsdCents:100,priceNprPaisa:10000,
      status:"draft",licenseSummary:"Personal use",
    });
    assert.equal(draft.status,"draft");
    const publishedDraft = shop.updateShopProduct(draft.id,{
      assetKey:"products/draft.zip",sampleAssetKey:"samples/draft.pdf",
      compatibility:["PDF reader"],limitations:["Engineering review required"],
      formats:["PDF","ZIP"],deliveryTerms:"Secure download after payment",
      supportRefundTerms:"Support available; refund terms shown before checkout",
      status:"published",
    });
    assert.equal(publishedDraft.status,"published");
    const publicProduct = shop.getPublishedShopProduct("product-a");
    assert.equal(Object.hasOwn(publicProduct,"assetKey"),false);
    assert.equal(Object.hasOwn(publicProduct,"sampleAssetKey"),false);
    assert.equal(Object.hasOwn(publicProduct,"externalUrl"),false);
    const publicBySlug = shop.getPublishedShopProductBySlug("product-a");
    assert.equal(Object.hasOwn(publicBySlug,"assetKey"),false);
    const first = shop.addShopCartItem("user-a","product-a",2);
    assert.equal(first.count,2);
    assert.equal(first.subtotal.USD,300);
    assert.equal(first.subtotal.NPR,41000);
    const itemId = first.items[0].cartItemId;
    assert.equal(shop.updateShopCartItem("user-b",itemId,1),undefined);
    const updated = shop.updateShopCartItem("user-a",itemId,1);
    assert.equal(updated.count,1);
    assert.equal(updated.subtotal.USD,150);

    const order = shop.createShopOrder("user-a","USD","checkout-attempt-1");
    assert.equal(order.status,"pending_payment");
    assert.equal(order.totalMinor,150);
    assert.equal(order.items[0].name,"Verified workbook");
    assert.equal(Object.hasOwn(order.items[0],"assetKey"),false);
    const ownedOrder = shop.getShopOrderForUser(order.id,"user-a");
    assert.equal(Object.hasOwn(ownedOrder.items[0],"asset_key_snapshot"),false);
    assert.equal(Object.hasOwn(ownedOrder,"payment_reference"),false);
    assert.equal(Object.hasOwn(ownedOrder,"idempotency_key"),false);
    const historyOrder = shop.listShopOrdersForUser("user-a").find((item)=>item.id===order.id);
    assert.equal(Object.hasOwn(historyOrder.items[0],"asset_key_snapshot"),false);
    const replay = shop.createShopOrder("user-a","USD","checkout-attempt-1");
    assert.equal(replay.id,order.id);
    assert.equal(replay.reused,true);
    assert.equal(shop.getShopCart("user-b").count,0);

    assert.throws(() => shop.createShopProduct({slug:"incomplete-product",name:"",category:"",description:"",productType:"download",fulfillmentStatus:"ready",priceUsdCents:100,priceNprPaisa:10000,assetKey:"products/a.zip",status:"published"}), /Publication requirements missing/);
    assert.ok(shop.attachShopPayment(order.id,"pidx-1"));
    assert.equal(shop.attachShopPayment(order.id,"pidx-2"),undefined);

    const stripeOrder = shop.createShopOrder("user-a","USD","stripe-attempt-1","product-a",1);
    assert.ok(shop.attachShopStripeSession(stripeOrder.id,"cs_test_123"));
    const fulfilled = shop.completeShopStripeOrder(stripeOrder.id,"cs_test_123",150);
    assert.equal(fulfilled.status,"fulfilled");
    const duplicateFulfilment = shop.completeShopStripeOrder(stripeOrder.id,"cs_test_123",150);
    assert.equal(duplicateFulfilment.status,"fulfilled");
    assert.equal(shop.completeShopStripeOrder(stripeOrder.id,"wrong-session",150),undefined);
    assert.equal(shop.completeShopStripeOrder(stripeOrder.id,"cs_test_123",999),undefined);
    const grants = new DatabaseSync(database).prepare("SELECT COUNT(*) AS count FROM shop_download_grants WHERE order_item_id=?").get(stripeOrder.items[0].id);
    assert.equal(grants.count,1);
    assert.equal(shop.attachShopStripeSession(stripeOrder.id,"cs_test_456"),undefined);

    const khaltiOrder = shop.createShopOrder("user-b","NPR","khalti-order-attempt-1","product-a",1);
    assert.equal(khaltiOrder.status,"pending_payment");
    assert.ok(shop.attachShopPayment(khaltiOrder.id,"pidx-khalti-1"));
    assert.equal(shop.completeShopKhaltiOrder(khaltiOrder.id,"wrong-pidx","tx-khalti-1",khaltiOrder.totalMinor),undefined);
    assert.equal(shop.completeShopKhaltiOrder(khaltiOrder.id,"pidx-khalti-1","tx-khalti-1",khaltiOrder.totalMinor).status,"fulfilled");
    assert.equal(shop.completeShopKhaltiOrder(khaltiOrder.id,"pidx-khalti-1","tx-khalti-1",khaltiOrder.totalMinor).status,"fulfilled");
    assert.equal(shop.completeShopKhaltiOrder(khaltiOrder.id,"pidx-khalti-1","wrong-transaction",khaltiOrder.totalMinor),undefined);
    const khaltiRefs = new DatabaseSync(database).prepare("SELECT payment_reference,provider_transaction_id FROM shop_orders WHERE id=?").get(khaltiOrder.id);
    assert.equal(khaltiRefs.payment_reference,"pidx-khalti-1");
    assert.equal(khaltiRefs.provider_transaction_id,"tx-khalti-1");
    const duplicatePidxOrder = shop.createShopOrder("user-a","NPR","khalti-order-attempt-2","product-a",1);
    assert.equal(shop.attachShopPayment(duplicatePidxOrder.id,"pidx-khalti-1"),undefined);

    const appOrder = shop.createShopOrder("user-a","USD","app-license-attempt-1","app-license",1);
    assert.equal(appOrder.status,"pending_payment");
    assert.equal(appOrder.items[0].productType,"license");
    assert.ok(shop.attachShopStripeSession(appOrder.id,"cs_test_app_1"));
    const appFulfilled = shop.completeShopStripeOrder(appOrder.id,"cs_test_app_1",200);
    assert.equal(appFulfilled.status,"fulfilled");
    assert.ok(shop.getPurchasedShopApp("user-a","civil-qa-qc-workbench"));
    assert.equal(shop.getPurchasedShopApp("user-b","civil-qa-qc-workbench"),undefined);
  } finally {
    delete require.cache[modulePath];
    if(previous===undefined) delete process.env.SQLITE_DATA_FILE;
    else process.env.SQLITE_DATA_FILE=previous;
    fs.rmSync(directory,{recursive:true,force:true});
  }
});
