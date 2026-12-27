-- Dia4AI D1 schema baseline.
-- Mirrors the repository's SQLite schema versions 1-6.
-- Apply only to the isolated staging D1 database. No production data is imported.
-- D1 migrations manage schema versioning; SQLite PRAGMA user_version is intentionally omitted.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS uploaded_documents (
  id TEXT PRIMARY KEY NOT NULL,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  url TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  extracted_text TEXT,
  pages_json TEXT,
  owner_user_id TEXT,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quizzes (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  questions_json TEXT NOT NULL,
  owner_user_id TEXT,
  source_document_id TEXT,
  created_at TEXT,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY(source_document_id) REFERENCES uploaded_documents(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  quiz_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  percentage INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_memberships (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, workspace_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS spreadsheets (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  owner_user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  sheets_json TEXT NOT NULL,
  version INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted INTEGER NOT NULL,
  versions_json TEXT NOT NULL,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payment_orders (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL CHECK(provider = 'khalti'),
  plan_key TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK(amount > 0),
  currency TEXT NOT NULL,
  purchase_order_id TEXT NOT NULL UNIQUE,
  pidx TEXT UNIQUE,
  payment_url TEXT,
  transaction_id TEXT,
  status TEXT NOT NULL CHECK(status IN ('creating','pending','completed','failed','verification_failed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS user_entitlements (
  user_id TEXT NOT NULL,
  plan_key TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  source_order_id TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id, plan_key),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY(source_order_id) REFERENCES payment_orders(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  name TEXT NOT NULL,
  project_type TEXT NOT NULL,
  discipline TEXT NOT NULL,
  jurisdiction TEXT,
  standard TEXT,
  assumptions_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK(status IN ('draft','active','review','accepted','archived')),
  revision INTEGER NOT NULL DEFAULT 1,
  acceptance_status TEXT NOT NULL CHECK(acceptance_status IN ('not_reviewed','pending','approved','rejected')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS artifacts (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT,
  job_id TEXT,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  storage_path TEXT,
  content_sha256 TEXT,
  size_bytes INTEGER,
  revision INTEGER NOT NULL DEFAULT 1,
  verification_status TEXT NOT NULL CHECK(verification_status IN ('unverified','verified','rejected')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT,
  capability_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('created','queued','running','waiting_approval','retrying','completed','failed','cancelled','refunded')),
  input_json TEXT NOT NULL DEFAULT '{}',
  output_artifact_id TEXT,
  attempt INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  available_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  failure_code TEXT,
  failure_message TEXT,
  correlation_id TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  worker_id TEXT,
  claim_token TEXT,
  lease_expires_at TEXT,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY(output_artifact_id) REFERENCES artifacts(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS job_steps (
  id TEXT PRIMARY KEY NOT NULL,
  job_id TEXT NOT NULL,
  step_index INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('agent','tool','verification','approval')),
  target_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('created','queued','running','waiting_approval','retrying','completed','failed','cancelled','refunded')),
  input_json TEXT NOT NULL DEFAULT '{}',
  output_json TEXT,
  attempt INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(job_id, step_index),
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS usage_events (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT,
  job_id TEXT,
  capability_id TEXT NOT NULL,
  units INTEGER NOT NULL CHECK(units > 0),
  unit_type TEXT NOT NULL CHECK(unit_type IN ('job','token','minute','file','demo')),
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL,
  FOREIGN KEY(job_id) REFERENCES jobs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY NOT NULL,
  actor_user_id TEXT,
  workspace_id TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK(outcome IN ('success','denied','failure')),
  correlation_id TEXT NOT NULL,
  metadata_json TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(actor_user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  key TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  route TEXT NOT NULL,
  response_status INTEGER,
  response_json TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS project_context (
  id TEXT PRIMARY KEY NOT NULL,
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('note','instruction','requirement','decision','memory')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  project_id TEXT,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('once','interval')),
  status TEXT NOT NULL CHECK(status IN ('active','paused','completed','cancelled')),
  run_at TEXT,
  interval_minutes INTEGER,
  next_run_at TEXT NOT NULL,
  capability_id TEXT NOT NULL,
  job_input_json TEXT NOT NULL DEFAULT '{}',
  requires_approval INTEGER NOT NULL DEFAULT 0 CHECK(requires_approval IN (0,1)),
  last_run_at TEXT,
  last_job_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS dia_bridge_cases (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'received',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  agent_plan_json TEXT NOT NULL,
  agent_summary TEXT,
  response_draft TEXT,
  escalation_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dia_bridge_case_events (
  id TEXT PRIMARY KEY NOT NULL,
  case_id TEXT NOT NULL,
  actor_type TEXT NOT NULL,
  actor_id TEXT,
  event_type TEXT NOT NULL,
  detail_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(case_id) REFERENCES dia_bridge_cases(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS uploaded_documents_owner_idx ON uploaded_documents(owner_user_id);
CREATE INDEX IF NOT EXISTS quizzes_owner_idx ON quizzes(owner_user_id, created_at);
CREATE INDEX IF NOT EXISTS attempts_user_idx ON attempts(user_id, created_at);
CREATE INDEX IF NOT EXISTS workspace_memberships_user_idx ON workspace_memberships(user_id, workspace_id);
CREATE INDEX IF NOT EXISTS payment_orders_user_idx ON payment_orders(user_id, created_at);
CREATE INDEX IF NOT EXISTS jobs_queue_idx ON jobs(status, available_at, created_at);
CREATE INDEX IF NOT EXISTS jobs_user_idx ON jobs(user_id, created_at);
CREATE INDEX IF NOT EXISTS jobs_lease_expiry_idx ON jobs(status, lease_expires_at);
CREATE INDEX IF NOT EXISTS projects_workspace_idx ON projects(workspace_id, updated_at);
CREATE INDEX IF NOT EXISTS artifacts_project_idx ON artifacts(project_id, created_at);
CREATE INDEX IF NOT EXISTS usage_user_idx ON usage_events(user_id, created_at);
CREATE INDEX IF NOT EXISTS audit_workspace_idx ON audit_events(workspace_id, created_at);
CREATE INDEX IF NOT EXISTS project_context_project_idx ON project_context(project_id, updated_at);
CREATE INDEX IF NOT EXISTS schedules_due_idx ON schedules(status, next_run_at);
CREATE INDEX IF NOT EXISTS schedules_owner_idx ON schedules(user_id, workspace_id, next_run_at);
CREATE INDEX IF NOT EXISTS dia_bridge_cases_user_updated_idx ON dia_bridge_cases(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS dia_bridge_case_events_case_idx ON dia_bridge_case_events(case_id, created_at);
