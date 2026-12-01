#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
  path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
  "iia.sqlite",
));
if (!fs.existsSync(sqliteFile)) throw new Error("SQLite database not found: " + sqliteFile);
const db = new DatabaseSync(sqliteFile);
try {
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
  const version = Number(db.prepare("PRAGMA user_version").get().user_version);
  if (version > 6) throw new Error("Database schema version " + version + " is newer than supported version 6.");
  if (version < 4) throw new Error("Run migrate-sqlite-v4.cjs before v5.");
  if (version === 5) {
    db.exec(`
      ALTER TABLE shop_products ADD COLUMN formats_json TEXT NOT NULL DEFAULT '[]';
      ALTER TABLE shop_products ADD COLUMN delivery_terms TEXT NOT NULL DEFAULT '';
      ALTER TABLE shop_products ADD COLUMN support_refund_terms TEXT NOT NULL DEFAULT '';
      UPDATE shop_products SET status='draft' WHERE status='published' AND (
        TRIM(name)='' OR TRIM(category)='' OR TRIM(description)='' OR sample_asset_key IS NULL OR
        compatibility_json='[]' OR limitations_json='[]' OR TRIM(license_summary)=''
      );
    `);
    db.exec("PRAGMA user_version=6");
    db.exec("UPDATE migration_metadata SET schema_version=6 WHERE id=1");
    db.exec("COMMIT");
    console.log(JSON.stringify({ ok: true, alreadyUpgraded: false, fromVersion: 5, schemaVersion: 6 }));
    process.exit(0);
  }
  if (version === 6) {
    db.exec("COMMIT");
    console.log(JSON.stringify({ ok: true, alreadyUpgraded: true, schemaVersion: 6 }));
    process.exit(0);
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS shop_products (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      product_type TEXT NOT NULL CHECK(product_type IN ('download','license','external')),
      fulfillment_status TEXT NOT NULL CHECK(fulfillment_status IN ('ready','partner','external')),
      price_usd_cents INTEGER NOT NULL CHECK(price_usd_cents BETWEEN 100 AND 200),
      price_npr_paisa INTEGER NOT NULL CHECK(price_npr_paisa > 0),
      currency_updated_at TEXT NOT NULL,
      asset_key TEXT,
      external_url TEXT,
      sample_asset_key TEXT,
      compatibility_json TEXT NOT NULL DEFAULT '[]',
      limitations_json TEXT NOT NULL DEFAULT '[]',
      license_summary TEXT NOT NULL,
      formats_json TEXT NOT NULL DEFAULT '[]',
      delivery_terms TEXT NOT NULL DEFAULT '',
      support_refund_terms TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL CHECK(status IN ('draft','published','paused')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      CHECK((product_type = 'download' AND asset_key IS NOT NULL AND fulfillment_status = 'ready')
        OR (product_type = 'license' AND asset_key IS NULL)
        OR (product_type = 'external' AND external_url IS NOT NULL))
    );
    CREATE INDEX IF NOT EXISTS shop_products_catalog_idx ON shop_products(status, category, name);

    CREATE TABLE IF NOT EXISTS shopping_carts (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('active','checked_out','abandoned')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE UNIQUE INDEX IF NOT EXISTS shopping_carts_one_active_idx
      ON shopping_carts(user_id) WHERE status = 'active';

    CREATE TABLE IF NOT EXISTS shopping_cart_items (
      id TEXT PRIMARY KEY NOT NULL,
      cart_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 10),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(cart_id, product_id),
      FOREIGN KEY(cart_id) REFERENCES shopping_carts(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES shop_products(id) ON DELETE RESTRICT
    );
    CREATE INDEX IF NOT EXISTS shopping_cart_items_cart_idx ON shopping_cart_items(cart_id);

    CREATE TABLE IF NOT EXISTS shop_orders (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      cart_id TEXT,
      status TEXT NOT NULL CHECK(status IN ('pending_payment','paid','fulfilled','cancelled','refunded')),
      currency TEXT NOT NULL CHECK(currency IN ('NPR','USD')),
      subtotal_minor INTEGER NOT NULL CHECK(subtotal_minor > 0),
      tax_minor INTEGER NOT NULL DEFAULT 0 CHECK(tax_minor >= 0),
      total_minor INTEGER NOT NULL CHECK(total_minor > 0),
      payment_provider TEXT,
      payment_reference TEXT,
      idempotency_key TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      paid_at TEXT,
      UNIQUE(user_id, idempotency_key),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT,
      FOREIGN KEY(cart_id) REFERENCES shopping_carts(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS shop_orders_user_idx ON shop_orders(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS shop_orders_payment_idx ON shop_orders(status, payment_provider, payment_reference);

    CREATE TABLE IF NOT EXISTS shop_order_items (
      id TEXT PRIMARY KEY NOT NULL,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name_snapshot TEXT NOT NULL,
      product_type_snapshot TEXT NOT NULL,
      asset_key_snapshot TEXT,
      license_summary_snapshot TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 10),
      unit_amount_minor INTEGER NOT NULL CHECK(unit_amount_minor > 0),
      line_total_minor INTEGER NOT NULL CHECK(line_total_minor > 0),
      FOREIGN KEY(order_id) REFERENCES shop_orders(id) ON DELETE CASCADE,
      FOREIGN KEY(product_id) REFERENCES shop_products(id) ON DELETE RESTRICT
    );
    CREATE INDEX IF NOT EXISTS shop_order_items_order_idx ON shop_order_items(order_id);

    CREATE TABLE IF NOT EXISTS shop_download_grants (
      id TEXT PRIMARY KEY NOT NULL,
      order_item_id TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      asset_key TEXT NOT NULL,
      max_downloads INTEGER NOT NULL DEFAULT 5 CHECK(max_downloads BETWEEN 1 AND 20),
      download_count INTEGER NOT NULL DEFAULT 0 CHECK(download_count >= 0),
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY(order_item_id) REFERENCES shop_order_items(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS shop_download_grants_user_idx ON shop_download_grants(user_id, expires_at);
  `);
  db.exec("PRAGMA user_version=5");
  db.exec("UPDATE migration_metadata SET schema_version=5 WHERE id=1");
  db.exec("COMMIT");
  console.log(JSON.stringify({ ok: true, alreadyUpgraded: false, schemaVersion: 5 }));
} catch (error) {
  try { db.exec("ROLLBACK"); } catch {}
  console.error("SQLite v5/v6 upgrade failed: " + (error instanceof Error ? error.message : "unknown error"));
  process.exitCode = 1;
} finally {
  db.close();
}
