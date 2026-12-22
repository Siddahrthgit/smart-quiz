const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

const scripts = path.join(__dirname, "../scripts");
function runMigration(database, script) {
  execFileSync(process.execPath, [path.join(scripts, script)], {
    env: { ...process.env, SQLITE_DATA_FILE: database },
    stdio: "pipe",
  });
}

test("SQLite v5 worker leases upgrade to v6 commerce and v7 transparency without data loss", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "dia-shop-migrations-"));
  const database = path.join(directory, "shop.sqlite");
  const db = new DatabaseSync(database);
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY);
    INSERT INTO users (id) VALUES ('preserved-user');
    CREATE TABLE migration_metadata (id INTEGER PRIMARY KEY, schema_version INTEGER NOT NULL);
    INSERT INTO migration_metadata (id,schema_version) VALUES (1,5);
    CREATE TABLE jobs (
      id TEXT PRIMARY KEY, status TEXT NOT NULL, attempt INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 3, available_at TEXT, failure_code TEXT,
      failure_message TEXT, worker_id TEXT, claim_token TEXT, lease_expires_at TEXT,
      updated_at TEXT
    );
    INSERT INTO jobs (id,status,attempt,max_attempts) VALUES ('lease-job','queued',0,3);
    PRAGMA user_version=5;
  `);
  db.close();

  try {
    runMigration(database, "migrate-sqlite-v6.cjs");
    const v6 = new DatabaseSync(database);
    try {
      assert.equal(Number(v6.prepare("PRAGMA user_version").get().user_version), 6);
      assert.ok(v6.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='shop_orders_provider_reference_unique_idx'").get());
      for (const table of ["shop_products","shopping_carts","shopping_cart_items","shop_orders","shop_order_items","shop_download_grants"]) {
        assert.ok(v6.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table));
      }
      assert.ok(v6.prepare("SELECT name FROM pragma_table_info('jobs') WHERE name='lease_expires_at'").get());
      assert.equal(v6.prepare("SELECT id FROM users WHERE id='preserved-user'").get().id, "preserved-user");
      assert.throws(() => v6.prepare(`INSERT INTO shop_products
        (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,license_summary,status,created_at,updated_at)
        VALUES ('bad','bad','Bad','Test','Bad price','download','ready',99,10000,'2026-12-01T00:00:00Z','assets/bad.zip','Personal use','published','now','now')`).run());
      v6.prepare(`INSERT INTO shop_products
        (id,slug,name,category,description,product_type,fulfillment_status,price_usd_cents,price_npr_paisa,currency_updated_at,asset_key,sample_asset_key,compatibility_json,limitations_json,license_summary,status,created_at,updated_at)
        VALUES ('incomplete','incomplete','Incomplete','Test','Missing transparency fields','download','ready',100,10000,'2026-12-01T00:00:00Z','assets/incomplete.zip',NULL,'[]','[]','Personal use','published','now','now')`).run();
      assert.equal(v6.prepare("SELECT status FROM shop_products WHERE id='incomplete'").get().status, "published");
    } finally { v6.close(); }

    runMigration(database, "migrate-sqlite-v7.cjs");
    const v7 = new DatabaseSync(database);
    try {
      assert.equal(Number(v7.prepare("PRAGMA user_version").get().user_version), 7);
      assert.equal(Number(v7.prepare("SELECT schema_version FROM migration_metadata WHERE id=1").get().schema_version), 7);
      assert.ok(v7.prepare("SELECT name FROM pragma_table_info('shop_orders') WHERE name='provider_transaction_id'").get());
      for (const column of ["formats_json","delivery_terms","support_refund_terms"]) {
        assert.ok(v7.prepare("SELECT name FROM pragma_table_info('shop_products') WHERE name=?").get(column));
      }
      assert.equal(v7.prepare("SELECT status FROM shop_products WHERE id='incomplete'").get().status, "draft");
      assert.ok(v7.prepare("SELECT name FROM pragma_table_info('jobs') WHERE name='claim_token'").get());
      assert.equal(v7.prepare("SELECT id FROM users WHERE id='preserved-user'").get().id, "preserved-user");
    } finally { v7.close(); }

    // Both migrations are safe to re-run.
    runMigration(database, "migrate-sqlite-v6.cjs");
    runMigration(database, "migrate-sqlite-v7.cjs");
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
