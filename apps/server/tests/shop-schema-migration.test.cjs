const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

test("SQLite v5 creates commerce tables and enforces the $1-$2 product price range", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "dia-shop-v5-"));
  const database = path.join(directory, "shop.sqlite");
  const db = new DatabaseSync(database);
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY);
    CREATE TABLE migration_metadata (id INTEGER PRIMARY KEY, schema_version INTEGER NOT NULL);
    INSERT INTO migration_metadata (id,schema_version) VALUES (1,4);
    PRAGMA user_version=4;
  `);
  db.close();

  const script = path.join(__dirname, "../scripts/migrate-sqlite-v5.cjs");
  execFileSync(process.execPath, [script], {
    env: { ...process.env, SQLITE_DATA_FILE: database },
    stdio: "pipe",
  });

  const migrated = new DatabaseSync(database);
  try {
    assert.equal(Number(migrated.prepare("PRAGMA user_version").get().user_version), 6);
    for (const table of ["shop_products","shopping_carts","shopping_cart_items","shop_orders","shop_order_items","shop_download_grants"]) {
      assert.ok(migrated.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table));
    }
    assert.equal(Number(migrated.prepare("SELECT schema_version FROM migration_metadata WHERE id=1").get().schema_version),6);
    assert.ok(migrated.prepare("SELECT name FROM pragma_table_info('shop_products') WHERE name='formats_json'").get());
    assert.ok(migrated.prepare("SELECT name FROM pragma_table_info('shop_products') WHERE name='delivery_terms'").get());
    assert.ok(migrated.prepare("SELECT name FROM pragma_table_info('shop_products') WHERE name='support_refund_terms'").get());
    assert.throws(() => migrated.prepare(`INSERT INTO shop_products
      (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,license_summary,status,created_at,updated_at)
      VALUES ('bad','bad','Bad','Test','Bad price','download','ready',99,10000,'2026-12-01T00:00:00Z','assets/bad.zip','Personal use','published','now','now')`).run());
    migrated.prepare(`INSERT INTO shop_products
      (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,license_summary,status,created_at,updated_at)
      VALUES ('good','good','Good','Test','Valid price','download','ready',100,10000,'2026-12-01T00:00:00Z','assets/good.zip','Personal use','published','now','now')`).run();
  } finally {
    migrated.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
