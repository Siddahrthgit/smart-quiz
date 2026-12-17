#!/usr/bin/env node
// Schema v6: Dia4AI marketplace tables (categories, listings, listing images).
// Requires schema version 5. Idempotent: a database already at version 6 exits cleanly.
// Rollback: scripts/rollback-sqlite-v6.sql (drops only marketplace tables; never touches users or audit_events).
const fs=require("node:fs");
const path=require("node:path");
const {DatabaseSync}=require("node:sqlite");
const sqliteFile=path.resolve(process.env.SQLITE_DATA_FILE || path.join(path.dirname(process.env.DATA_FILE || path.join(process.cwd(),"data","store.json")),"iia.sqlite"));
if(!fs.existsSync(sqliteFile)) throw new Error("SQLite database not found: "+sqliteFile);
const db=new DatabaseSync(sqliteFile);
try{
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
  const version=Number(db.prepare("PRAGMA user_version").get().user_version);
  if(version>6) throw new Error("Database schema version "+version+" is newer than supported version 6.");
  if(version<5) throw new Error("Run migrate-sqlite-v5.cjs before v6.");
  if(version===6){
    db.exec("COMMIT");
    console.log(JSON.stringify({ok:true,alreadyUpgraded:true,schemaVersion:6}));
    process.exit(0);
  }
  const now=new Date().toISOString();
  db.exec(`
    CREATE TABLE marketplace_categories (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL UNIQUE CHECK(length(slug) BETWEEN 2 AND 60),
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE marketplace_listings (
      id TEXT PRIMARY KEY NOT NULL,
      owner_user_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('sale','rent','service')),
      title TEXT NOT NULL CHECK(length(title) BETWEEN 3 AND 120),
      description TEXT NOT NULL CHECK(length(description) BETWEEN 10 AND 4000),
      item_condition TEXT CHECK(item_condition IS NULL OR item_condition IN ('new','used','refurbished')),
      price_amount INTEGER CHECK(price_amount IS NULL OR price_amount BETWEEN 0 AND 100000000),
      price_currency TEXT NOT NULL DEFAULT 'NPR' CHECK(price_currency='NPR'),
      price_unit TEXT CHECK(price_unit IS NULL OR price_unit IN ('item','day','hour','job','month')),
      quote_on_request INTEGER NOT NULL DEFAULT 0 CHECK(quote_on_request IN (0,1)),
      location_city TEXT NOT NULL CHECK(length(location_city) BETWEEN 2 AND 80),
      location_region TEXT CHECK(location_region IS NULL OR length(location_region) <= 80),
      availability TEXT NOT NULL CHECK(availability IN ('available','limited','unavailable')),
      status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      published_at TEXT,
      CHECK((quote_on_request=1 AND price_amount IS NULL) OR (quote_on_request=0 AND price_amount IS NOT NULL)),
      FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE RESTRICT,
      FOREIGN KEY(category_id) REFERENCES marketplace_categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE marketplace_listing_images (
      id TEXT PRIMARY KEY NOT NULL,
      listing_id TEXT NOT NULL,
      url TEXT NOT NULL CHECK(length(url) <= 500 AND url LIKE 'https://%'),
      position INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY(listing_id) REFERENCES marketplace_listings(id) ON DELETE CASCADE
    );

    CREATE INDEX marketplace_listings_public_idx ON marketplace_listings(status, category_id, published_at);
    CREATE INDEX marketplace_listings_owner_idx ON marketplace_listings(owner_user_id, updated_at);
    CREATE INDEX marketplace_listings_city_idx ON marketplace_listings(location_city COLLATE NOCASE);
    CREATE INDEX marketplace_images_listing_idx ON marketplace_listing_images(listing_id, position);
  `);
  const seed=db.prepare("INSERT INTO marketplace_categories (id,slug,name,sort_order,created_at) VALUES (?,?,?,?,?)");
  [
    ["cat-products","products","Products",1],
    ["cat-tools-equipment","tools-equipment","Tools & Equipment",2],
    ["cat-professional-work","professional-work","Professional Work",3],
    ["cat-services-physical-work","services-physical-work","Services & Physical Work",4],
  ].forEach(([id,slug,name,order])=>seed.run(id,slug,name,order,now));
  db.exec("PRAGMA user_version=6");
  db.exec("UPDATE migration_metadata SET schema_version=6 WHERE id=1");
  db.exec("COMMIT");
  console.log(JSON.stringify({ok:true,alreadyUpgraded:false,schemaVersion:6}));
}catch(e){
  try{db.exec("ROLLBACK")}catch{}
  try{db.close()}catch{}
  console.error("SQLite v6 upgrade failed: "+(e instanceof Error?e.message:"unknown error"));
  process.exitCode=1;
}
