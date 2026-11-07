import { DatabaseSync } from "node:sqlite";

export const CURRENT_SCHEMA_VERSION = 1;

export function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const row = db.prepare("SELECT MAX(version) AS version FROM schema_migrations").get() as { version?: number | null } | undefined;
  const current = Number(row?.version || 0);
  if (current >= CURRENT_SCHEMA_VERSION) return;

  // Version 1 records the durable snapshot-store contract. The existing
  // snapshot remains the source of application data while repository
  // extraction is completed incrementally; this marker makes future changes
  // explicit and prevents silent schema drift.
  db.prepare("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)").run(
    CURRENT_SCHEMA_VERSION,
    new Date().toISOString(),
  );
}
