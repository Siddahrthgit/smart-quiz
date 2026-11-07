import { DatabaseSync } from "node:sqlite";

export const CURRENT_SCHEMA_VERSION = 3;

export function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const row = db.prepare("SELECT MAX(version) AS version FROM schema_migrations").get() as { version?: number | null } | undefined;
  let current = Number(row?.version || 0);
  if (current < 1) {
    db.prepare("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)").run(1, new Date().toISOString());
    current = 1;
  }
  if (current < 2) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS project_categories (
        id TEXT PRIMARY KEY, parent_id TEXT REFERENCES project_categories(id),
        slug TEXT NOT NULL UNIQUE, label TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_products (
        id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES project_categories(id),
        slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, summary TEXT NOT NULL,
        scope_json TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'draft'
          CHECK(status IN ('draft','review','published','archived')),
        license_id TEXT, current_version_id TEXT, price_minor INTEGER NOT NULL DEFAULT 0
          CHECK(price_minor >= 0), currency TEXT NOT NULL DEFAULT 'NPR',
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_product_versions (
        id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES project_products(id) ON DELETE CASCADE,
        version TEXT NOT NULL, change_summary TEXT NOT NULL DEFAULT '',
        manifest_json TEXT NOT NULL DEFAULT '{}',
        validation_status TEXT NOT NULL DEFAULT 'unreviewed'
          CHECK(validation_status IN ('unreviewed','sample','reviewed','approved','rejected')),
        published_at TEXT, created_at TEXT NOT NULL,
        UNIQUE(product_id, version)
      );
      CREATE TABLE IF NOT EXISTS custom_project_requests (
        id TEXT PRIMARY KEY, requester_user_id TEXT NOT NULL, workspace_id TEXT NOT NULL,
        title TEXT NOT NULL, field TEXT NOT NULL, category_id TEXT REFERENCES project_categories(id),
        brief TEXT NOT NULL, intended_use TEXT NOT NULL DEFAULT '',
        constraints_json TEXT NOT NULL DEFAULT '{}', deliverables_json TEXT NOT NULL DEFAULT '[]',
        preferred_formats_json TEXT NOT NULL DEFAULT '[]', budget_minor INTEGER,
        budget_currency TEXT NOT NULL DEFAULT 'NPR', target_date TEXT,
        status TEXT NOT NULL DEFAULT 'submitted'
          CHECK(status IN ('draft','submitted','needs_information','under_review','proposal_ready',
            'awaiting_customer_approval','approved','in_progress','internal_review','customer_review',
            'revision_requested','delivered','closed','declined','cancelled','expired')),
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_project_products_status_category
        ON project_products(status, category_id, updated_at);
      CREATE INDEX IF NOT EXISTS idx_custom_requests_owner
        ON custom_project_requests(requester_user_id, updated_at);
      CREATE TABLE IF NOT EXISTS custom_project_proposals (
        id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES custom_project_requests(id) ON DELETE CASCADE,
        revision INTEGER NOT NULL, scope_json TEXT NOT NULL, deliverables_json TEXT NOT NULL,
        milestones_json TEXT NOT NULL, amount_minor INTEGER NOT NULL CHECK(amount_minor >= 0),
        currency TEXT NOT NULL, terms TEXT NOT NULL, expires_at TEXT,
        approved_at TEXT, created_at TEXT NOT NULL, UNIQUE(request_id, revision)
      );
      CREATE TABLE IF NOT EXISTS project_activity_events (
        id TEXT PRIMARY KEY, project_request_id TEXT NOT NULL
          REFERENCES custom_project_requests(id) ON DELETE CASCADE,
        actor_user_id TEXT NOT NULL, event_type TEXT NOT NULL, metadata_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL
      );
    `);
    const categories = [
      ["civil-structural","Civil & Structural"],["geotechnical","Geotechnical"],
      ["transportation","Transportation"],["water-resources","Water Resources"],
      ["mechanical","Mechanical"],["hvac","HVAC & Refrigeration"],
      ["electrical","Electrical & Power"],["electronics","Electronics & Instrumentation"],
      ["mep","MEP Engineering"],["plumbing","Plumbing & Public Health"],
      ["fire-protection","Fire Protection"],["chemical-process","Chemical & Process"],
      ["computer-software","Computer & Software"],["robotics-automation","Robotics & Automation"],
      ["environmental","Environmental"],["energy-renewables","Energy & Renewables"],
      ["agricultural","Agricultural"],["biomedical","Biomedical"],
      ["aerospace","Aerospace"],["automotive","Automotive"],
      ["marine","Marine"],["mining","Mining"],["architecture-bim","Architecture & BIM"],
      ["other-engineering","Other Engineering"],["other-field","Other / Non-engineering"]
    ];
    const insert = db.prepare("INSERT OR IGNORE INTO project_categories (id, slug, label, active, sort_order, created_at) VALUES (?, ?, ?, 1, ?, ?)");
    const now = new Date().toISOString();
    categories.forEach(([slug,label], index) => insert.run(slug, slug, label, index, now));
    db.prepare("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)").run(2, now);
  }    if (current < 3) {
    db.exec(`
      ALTER TABLE project_products ADD COLUMN assistant_instruction_version TEXT NOT NULL DEFAULT '1';
      CREATE TABLE IF NOT EXISTS project_deliverables (
        id TEXT PRIMARY KEY, product_version_id TEXT NOT NULL REFERENCES project_product_versions(id) ON DELETE CASCADE,
        kind TEXT NOT NULL, title TEXT NOT NULL, file_id TEXT, format TEXT NOT NULL DEFAULT '',
        revision INTEGER NOT NULL DEFAULT 1, required INTEGER NOT NULL DEFAULT 0, metadata_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_licenses (
        id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES project_products(id) ON DELETE CASCADE,
        terms TEXT NOT NULL, seats INTEGER NOT NULL DEFAULT 1, expiry_at TEXT, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_purchases (
        id TEXT PRIMARY KEY, buyer_user_id TEXT NOT NULL, buyer_workspace_id TEXT NOT NULL,
        product_id TEXT NOT NULL REFERENCES project_products(id), product_version_id TEXT NOT NULL REFERENCES project_product_versions(id),
        amount_minor INTEGER NOT NULL CHECK(amount_minor >= 0), currency TEXT NOT NULL,
        payment_state TEXT NOT NULL DEFAULT 'pending', entitlement_state TEXT NOT NULL DEFAULT 'none',
        provider_reference TEXT, idempotency_key TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
        UNIQUE(buyer_user_id, idempotency_key)
      );
      CREATE TABLE IF NOT EXISTS project_workspaces (
        id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES project_products(id),
        product_version_id TEXT NOT NULL REFERENCES project_product_versions(id),
        owner_user_id TEXT NOT NULL, owner_workspace_id TEXT NOT NULL,
        source_purchase_id TEXT NOT NULL UNIQUE REFERENCES project_purchases(id),
        iia_project_id TEXT UNIQUE, access_policy TEXT NOT NULL DEFAULT 'owner',
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_assistant_profiles (
        id TEXT PRIMARY KEY, project_workspace_id TEXT NOT NULL UNIQUE REFERENCES project_workspaces(id) ON DELETE CASCADE,
        instruction_version TEXT NOT NULL DEFAULT '1', knowledge_scope_json TEXT NOT NULL DEFAULT '{}',
        capability_allowlist_json TEXT NOT NULL DEFAULT '[]', config_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS custom_project_milestones (
        id TEXT PRIMARY KEY, proposal_id TEXT NOT NULL REFERENCES custom_project_proposals(id) ON DELETE CASCADE,
        sequence_no INTEGER NOT NULL, title TEXT NOT NULL, due_at TEXT, status TEXT NOT NULL DEFAULT 'pending',
        acceptance_criteria TEXT NOT NULL DEFAULT '', UNIQUE(proposal_id, sequence_no)
      );
      CREATE TABLE IF NOT EXISTS project_reviews (
        id TEXT PRIMARY KEY, project_workspace_id TEXT NOT NULL REFERENCES project_workspaces(id) ON DELETE CASCADE,
        reviewer_user_id TEXT NOT NULL, review_type TEXT NOT NULL, decision TEXT NOT NULL,
        findings TEXT NOT NULL DEFAULT '', evidence_file_ids_json TEXT NOT NULL DEFAULT '[]', reviewed_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_revisions (
        id TEXT PRIMARY KEY, project_workspace_id TEXT NOT NULL REFERENCES project_workspaces(id) ON DELETE CASCADE,
        version TEXT NOT NULL, change_summary TEXT NOT NULL DEFAULT '', manifest_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL, UNIQUE(project_workspace_id, version)
      );
      CREATE INDEX IF NOT EXISTS idx_project_purchases_buyer ON project_purchases(buyer_user_id, updated_at);
      CREATE INDEX IF NOT EXISTS idx_project_workspaces_owner ON project_workspaces(owner_user_id, updated_at);
      CREATE INDEX IF NOT EXISTS idx_project_deliverables_version ON project_deliverables(product_version_id, required);
    `);
    const now = new Date().toISOString();
    db.prepare("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)").run(3, now);
    current = 3;
  }

}
