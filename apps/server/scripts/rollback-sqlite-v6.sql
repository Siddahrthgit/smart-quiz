-- Rollback for migrate-sqlite-v6.cjs. Run only with a verified backup of iia.sqlite.
-- Removes marketplace tables only. Existing users, quizzes, payments and audit_events are untouched.
BEGIN IMMEDIATE;
DROP INDEX IF EXISTS marketplace_images_listing_idx;
DROP INDEX IF EXISTS marketplace_listings_city_idx;
DROP INDEX IF EXISTS marketplace_listings_owner_idx;
DROP INDEX IF EXISTS marketplace_listings_public_idx;
DROP TABLE IF EXISTS marketplace_listing_images;
DROP TABLE IF EXISTS marketplace_listings;
DROP TABLE IF EXISTS marketplace_categories;
PRAGMA user_version=5;
UPDATE migration_metadata SET schema_version=5 WHERE id=1;
COMMIT;
