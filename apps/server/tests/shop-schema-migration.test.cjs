const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

const migrationScript = path.join(__dirname, "../scripts/migrate-sqlite-v5.cjs");

function runMigration(database) {
  execFileSync(process.execPath, [migrationScript], {
    env: { ...process.env, SQLITE_DATA_FILE: database },
    stdio: "pipe",
  });
}

test("SQLite v4 -> v5 -> v6 commerce migration preserves the intermediate schema and enforces the $1-$2 product price range", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "dia-shop-migrations-"));
  const database = path.join(directory, "shop.sqlite");
  const db = new DatabaseSync(database);
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY);
    CREATE TABLE migration_metadata (id INTEGER PRIMARY KEY, schema_version INTEGER NOT NULL);
    INSERT INTO migration_metadata (id,schema_version) VALUES (1,4);
    PRAGMA user_version=4;
  `);
  db.close();

  try {
    // The first invocation creates the v5 commerce schema from v4.
    runMigration(database);
    const v5 = new DatabaseSync(database);
    try {
      assert.equal(Number(v5.prepare("PRAGMA user_version").get().user_version), 5);
      for (const table of ["shop_products","shopping_carts","shopping_cart_items","shop_orders","shop_order_items","shop_download_grants"]) {
        assert.ok(v5.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table));
      }
      assert.equal(Number(v5.prepare("SELECT schema_version FROM migration_metadata WHERE id=1").get().schema_version), 5);
      assert.throws(() => v5.prepare(`INSERT INTO shop_products
        (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,license_summary,status,created_at,updated_at)
        VALUES ('bad','bad','Bad','Test','Bad price','download','ready',99,10000,'2026-12-01T00:00:00Z','assets/bad.zip','Personal use','published','now','now')`).run());
      v5.prepare(`INSERT INTO shop_products
        (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,sample_asset_key,compatibility_json,limitations_json,license_summary,status,created_at,updated_at)
        VALUES ('incomplete','incomplete','Incomplete','Test','Missing transparency fields','download','ready',100,10000,'2026-12-01T00:00:00Z','assets/incomplete.zip',NULL,'[]','[]','Personal use','published','now','now')`).run();
      assert.equal(v5.prepare("SELECT status FROM shop_products WHERE id='incomplete'").get().status, "published");
    } finally {
      v5.close();
    }

    // The second invocation performs and verifies the explicit v5 -> v6 migration.
    runMigration(database);
    const v6 = new DatabaseSync(database);
    try {
      assert.equal(Number(v6.prepare("PRAGMA user_version").get().user_version), 6);
      assert.equal(Number(v6.prepare("SELECT schema_version FROM migration_metadata WHERE id=1").get().schema_version), 6);
      for (const column of ["formats_json","delivery_terms","support_refund_terms"]) {
        assert.ok(v6.prepare("SELECT name FROM pragma_table_info('shop_products') WHERE name=?").get(column));
      }
      assert.equal(v6.prepare("SELECT status FROM shop_products WHERE id='incomplete'").get().status, "draft");
    } finally {
      v6.close();
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
