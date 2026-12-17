// Runs against the compiled output (npm run build emits dist/). Uses a temporary SQLite database.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

const serverRoot = path.join(__dirname, "..");
const migrationScript = path.join(serverRoot, "scripts", "migrate-sqlite-v6.cjs");
const rollbackSql = fs.readFileSync(path.join(serverRoot, "scripts", "rollback-sqlite-v6.sql"), "utf8");
const { createMarketplaceRepository, MarketplaceError } = require("../dist/marketplace/listings.repository.js");
const { parseListingPatch, validateCompleteListing } = require("../dist/marketplace/validation.js");

const ALICE = "user-alice";
const BOB = "user-bob";
const CTX = { correlationId: "test-correlation" };

function makeDatabase(version = 5) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dia4ai-mkt-"));
  const file = path.join(dir, "iia.sqlite");
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE, password TEXT NOT NULL, created_at TEXT
    );
    CREATE TABLE migration_metadata (id INTEGER PRIMARY KEY, schema_version INTEGER NOT NULL);
    INSERT INTO migration_metadata (id, schema_version) VALUES (1, ${version});
    PRAGMA user_version = ${version};
    CREATE TABLE audit_events (
      id TEXT PRIMARY KEY NOT NULL, actor_user_id TEXT, workspace_id TEXT, action TEXT NOT NULL,
      resource_type TEXT NOT NULL, resource_id TEXT NOT NULL,
      outcome TEXT NOT NULL CHECK(outcome IN ('success','denied','failure')),
      correlation_id TEXT NOT NULL, metadata_json TEXT, created_at TEXT NOT NULL,
      FOREIGN KEY(actor_user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);
  db.prepare("INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)").run(ALICE, "Alice Seller", "alice@example.test", "x", "2026-01-01T00:00:00Z");
  db.prepare("INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)").run(BOB, "Bob Buyer", "bob@example.test", "x", "2026-01-01T00:00:00Z");
  db.close();
  return { dir, file };
}

function runMigration(file) {
  const out = execFileSync(process.execPath, [migrationScript], {
    env: { ...process.env, SQLITE_DATA_FILE: file }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
  });
  return JSON.parse(out.trim());
}

function migratedRepository() {
  const { file } = makeDatabase(5);
  runMigration(file);
  return { repo: createMarketplaceRepository(file), file };
}

function completeInput(overrides = {}) {
  const parsed = parseListingPatch({
    categorySlug: "tools-equipment", kind: "rent", title: "Concrete mixer for hire",
    description: "Petrol concrete mixer, serviced monthly, delivered within the city.",
    itemCondition: "used", priceAmount: 3000, priceUnit: "day", quoteOnRequest: false,
    locationCity: "Kathmandu", locationRegion: "Bagmati", availability: "available",
    status: "published", imageUrls: ["https://images.example.test/mixer.jpg"], ...overrides,
  });
  assert.deepEqual(parsed.errors, [], "fixture input must parse");
  const complete = validateCompleteListing(parsed.value);
  assert.deepEqual(complete.errors, [], "fixture input must be complete");
  return complete.value;
}

test("migration v6 creates tables, seeds the four categories and sets schema version 6", () => {
  const { file } = makeDatabase(5);
  assert.equal(runMigration(file).schemaVersion, 6);
  const db = new DatabaseSync(file);
  assert.equal(db.prepare("PRAGMA user_version").get().user_version, 6);
  const slugs = db.prepare("SELECT slug FROM marketplace_categories ORDER BY sort_order").all().map((r) => r.slug);
  assert.deepEqual(slugs, ["products", "tools-equipment", "professional-work", "services-physical-work"]);
  db.close();
});

test("migration v6 is idempotent and refuses databases at the wrong version", () => {
  const { file } = makeDatabase(5);
  runMigration(file);
  assert.equal(runMigration(file).alreadyUpgraded, true);
  const old = makeDatabase(4);
  assert.throws(() => runMigration(old.file), /Command failed/);
});

test("rollback script removes only marketplace tables and restores version 5", () => {
  const { file } = makeDatabase(5);
  runMigration(file);
  const db = new DatabaseSync(file);
  db.exec(rollbackSql);
  assert.equal(db.prepare("PRAGMA user_version").get().user_version, 5);
  const names = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name);
  assert.ok(!names.some((n) => n.startsWith("marketplace_")));
  assert.ok(names.includes("users") && names.includes("audit_events"));
  db.close();
});

test("validation rejects malformed listings with specific messages", () => {
  const bad = parseListingPatch({ kind: "barter", title: "a", imageUrls: ["http://insecure.test/x.jpg"] });
  assert.ok(bad.errors.some((e) => e.includes("kind")));
  assert.ok(bad.errors.some((e) => e.includes("title")));
  assert.ok(bad.errors.some((e) => e.includes("https")));
  const javascriptUrl = parseListingPatch({ imageUrls: ["javascript:alert(1)"] });
  assert.ok(javascriptUrl.errors.length > 0);
  const credentials = parseListingPatch({ imageUrls: ["https://user:pass@images.example.test/a.jpg"] });
  assert.ok(credentials.errors.length > 0);
  assert.ok(parseListingPatch({ imageUrls: Array(9).fill("https://a.example.test/x.jpg") }).errors.length > 0);
  assert.ok(parseListingPatch(null).errors.length > 0);
});

test("validation enforces price and quote rules across the merged listing", () => {
  const quoteWithPrice = validateCompleteListing({ ...completeInput(), quoteOnRequest: true, priceAmount: 500 });
  assert.ok(quoteWithPrice.errors.some((e) => e.includes("priceAmount must be null")));
  const priceWithoutUnit = validateCompleteListing({ ...completeInput(), priceUnit: null });
  assert.ok(priceWithoutUnit.errors.some((e) => e.includes("priceUnit")));
  const serviceWithCondition = validateCompleteListing({ ...completeInput(), kind: "service", itemCondition: "new" });
  assert.ok(serviceWithCondition.errors.some((e) => e.includes("itemCondition")));
  const quoteOk = validateCompleteListing({ ...completeInput(), quoteOnRequest: true, priceAmount: null, priceUnit: null });
  assert.deepEqual(quoteOk.errors, []);
});

test("created listings persist with images, ownership and an audit record", () => {
  const { repo, file } = migratedRepository();
  const record = repo.createListing(ALICE, completeInput(), CTX);
  assert.equal(record.ownerUserId, ALICE);
  assert.equal(record.sellerName, "Alice Seller");
  assert.equal(record.category.slug, "tools-equipment");
  assert.deepEqual(record.images, ["https://images.example.test/mixer.jpg"]);
  assert.equal(record.price.amount, 3000);
  assert.ok(record.publishedAt);
  const db = new DatabaseSync(file);
  const audit = db.prepare("SELECT action, actor_user_id AS actor FROM audit_events WHERE resource_id = ?").get(record.id);
  assert.equal(audit.action, "listing.created");
  assert.equal(audit.actor, ALICE);
  db.close();
});

test("creating a listing with an unknown category fails without writing anything", () => {
  const { repo, file } = migratedRepository();
  assert.throws(() => repo.createListing(ALICE, completeInput({ categorySlug: "unknown-slug" }), CTX), (e) => e.code === "CATEGORY_NOT_FOUND");
  const db = new DatabaseSync(file);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM marketplace_listings").get().n, 0);
  db.close();
});

test("public search returns only published listings and respects filters and pagination", () => {
  const { repo } = migratedRepository();
  repo.createListing(ALICE, completeInput({ title: "Published mixer", status: "published" }), CTX);
  repo.createListing(ALICE, completeInput({ title: "Draft mixer", status: "draft" }), CTX);
  repo.createListing(ALICE, completeInput({ title: "Plumbing repair", categorySlug: "services-physical-work", kind: "service", itemCondition: null, priceUnit: "job", status: "published", locationCity: "Pokhara" }), CTX);

  const all = repo.searchPublished({ sort: "newest", page: 1, pageSize: 12 });
  assert.equal(all.total, 2);
  assert.ok(all.items.every((item) => item.status === "published"));

  const byCategory = repo.searchPublished({ categorySlug: "services-physical-work", sort: "newest", page: 1, pageSize: 12 });
  assert.equal(byCategory.total, 1);
  assert.equal(byCategory.items[0].title, "Plumbing repair");

  const byCity = repo.searchPublished({ city: "pokhara", sort: "newest", page: 1, pageSize: 12 });
  assert.equal(byCity.total, 1, "city filter is case-insensitive");

  const paged = repo.searchPublished({ sort: "newest", page: 2, pageSize: 1 });
  assert.equal(paged.items.length, 1);
  assert.equal(paged.totalPages, 2);
});

test("search text is treated literally, including LIKE wildcards", () => {
  const { repo } = migratedRepository();
  repo.createListing(ALICE, completeInput({ title: "Mixer 100% steel drum" }), CTX);
  repo.createListing(ALICE, completeInput({ title: "Mixer without percent sign" }), CTX);
  assert.equal(repo.searchPublished({ q: "100%", sort: "newest", page: 1, pageSize: 12 }).total, 1);
  assert.equal(repo.searchPublished({ q: "%", sort: "newest", page: 1, pageSize: 12 }).total, 1);
  assert.equal(repo.searchPublished({ q: "_", sort: "newest", page: 1, pageSize: 12 }).total, 0);
});

test("price sorting places quote-on-request listings last", () => {
  const { repo } = migratedRepository();
  repo.createListing(ALICE, completeInput({ title: "Expensive hire", priceAmount: 9000 }), CTX);
  repo.createListing(ALICE, completeInput({ title: "Cheap hire", priceAmount: 500 }), CTX);
  repo.createListing(ALICE, completeInput({ title: "Quote only", quoteOnRequest: true, priceAmount: null, priceUnit: null }), CTX);
  const asc = repo.searchPublished({ sort: "price_asc", page: 1, pageSize: 12 }).items.map((i) => i.title);
  assert.deepEqual(asc, ["Cheap hire", "Expensive hire", "Quote only"]);
  const desc = repo.searchPublished({ sort: "price_desc", page: 1, pageSize: 12 }).items.map((i) => i.title);
  assert.deepEqual(desc, ["Expensive hire", "Cheap hire", "Quote only"]);
});

test("draft listings are visible only to their owner", () => {
  const { repo } = migratedRepository();
  const draft = repo.createListing(ALICE, completeInput({ status: "draft" }), CTX);
  assert.equal(repo.getVisibleListing(draft.id), null);
  assert.equal(repo.getVisibleListing(draft.id, BOB), null);
  assert.equal(repo.getVisibleListing(draft.id, ALICE).id, draft.id);
});

test("only the owner can update a listing, and other users receive not found", () => {
  const { repo } = migratedRepository();
  const listing = repo.createListing(ALICE, completeInput(), CTX);
  assert.throws(() => repo.updateListing(BOB, listing.id, { title: "Hijacked title" }, CTX), (e) => e instanceof MarketplaceError && e.status === 404);
  const unchanged = repo.getVisibleListing(listing.id);
  assert.equal(unchanged.title, "Concrete mixer for hire");
});

test("owner updates are validated against the merged listing", () => {
  const { repo } = migratedRepository();
  const listing = repo.createListing(ALICE, completeInput(), CTX);
  assert.throws(() => repo.updateListing(ALICE, listing.id, { quoteOnRequest: true }, CTX), (e) => e.code === "VALIDATION_FAILED");
  const updated = repo.updateListing(ALICE, listing.id, { quoteOnRequest: true, priceAmount: null, priceUnit: null, availability: "limited" }, CTX);
  assert.equal(updated.quoteOnRequest, true);
  assert.equal(updated.availability, "limited");
  assert.equal(updated.price.amount, null);
});

test("replacing images removes old rows and keeps the new order", () => {
  const { repo, file } = migratedRepository();
  const listing = repo.createListing(ALICE, completeInput({ imageUrls: ["https://a.example.test/1.jpg", "https://a.example.test/2.jpg"] }), CTX);
  const updated = repo.updateListing(ALICE, listing.id, { imageUrls: ["https://a.example.test/3.jpg"] }, CTX);
  assert.deepEqual(updated.images, ["https://a.example.test/3.jpg"]);
  const db = new DatabaseSync(file);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM marketplace_listing_images WHERE listing_id = ?").get(listing.id).n, 1);
  db.close();
});

test("publishing sets publishedAt once and keeps it across later edits", () => {
  const { repo } = migratedRepository();
  const draft = repo.createListing(ALICE, completeInput({ status: "draft" }), CTX);
  assert.equal(draft.publishedAt, null);
  const published = repo.updateListing(ALICE, draft.id, { status: "published" }, CTX);
  assert.ok(published.publishedAt);
  const again = repo.updateListing(ALICE, draft.id, { status: "draft" }, CTX);
  assert.equal(again.publishedAt, published.publishedAt);
});

test("archiving hides a listing from public search and blocks further edits", () => {
  const { repo } = migratedRepository();
  const listing = repo.createListing(ALICE, completeInput(), CTX);
  assert.equal(repo.searchPublished({ sort: "newest", page: 1, pageSize: 12 }).total, 1);
  assert.equal(repo.archiveListing(ALICE, listing.id, CTX).status, "archived");
  assert.equal(repo.searchPublished({ sort: "newest", page: 1, pageSize: 12 }).total, 0);
  assert.equal(repo.getVisibleListing(listing.id), null);
  assert.equal(repo.getVisibleListing(listing.id, ALICE).status, "archived");
  assert.throws(() => repo.updateListing(ALICE, listing.id, { title: "Edited after archive" }, CTX), (e) => e.status === 409);
  assert.equal(repo.archiveListing(ALICE, listing.id, CTX).status, "archived", "archiving twice is harmless");
});

test("another user cannot archive a listing", () => {
  const { repo } = migratedRepository();
  const listing = repo.createListing(ALICE, completeInput(), CTX);
  assert.throws(() => repo.archiveListing(BOB, listing.id, CTX), (e) => e.status === 404);
});

test("database constraints reject invalid rows even if validation is bypassed", () => {
  const { file } = makeDatabase(5);
  runMigration(file);
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON");
  const cat = db.prepare("SELECT id FROM marketplace_categories LIMIT 1").get().id;
  const insert = (overrides = {}) => {
    const row = { id: "x", owner: ALICE, kind: "sale", title: "Valid title", description: "A valid description here.", price: 100, quote: 0, status: "draft", ...overrides };
    db.prepare(`INSERT INTO marketplace_listings (id,owner_user_id,category_id,kind,title,description,price_amount,quote_on_request,location_city,availability,status,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(row.id, row.owner, cat, row.kind, row.title, row.description, row.price, row.quote, "Kathmandu", "available", row.status, "t", "t");
  };
  assert.throws(() => insert({ id: "a", kind: "barter" }));
  assert.throws(() => insert({ id: "b", status: "live" }));
  assert.throws(() => insert({ id: "c", quote: 1, price: 100 }));
  assert.throws(() => insert({ id: "d", owner: "missing-user" }));
  assert.throws(() => insert({ id: "e", price: null, quote: 0 }));
  insert({ id: "ok" });
  db.close();
});

test("missing database and missing schema produce 503 errors, not crashes", () => {
  const missing = createMarketplaceRepository(path.join(os.tmpdir(), "does-not-exist-" + Date.now() + ".sqlite"));
  assert.throws(() => missing.listCategories(), (e) => e.status === 503 && e.code === "MARKETPLACE_UNAVAILABLE");
  const { file } = makeDatabase(5);
  const notMigrated = createMarketplaceRepository(file);
  assert.throws(() => notMigrated.listCategories(), (e) => e.status === 503 && e.code === "MARKETPLACE_SCHEMA_MISSING");
});
