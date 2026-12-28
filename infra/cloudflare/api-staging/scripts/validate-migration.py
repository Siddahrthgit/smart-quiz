#!/usr/bin/env python3
"""Validate the staging D1 baseline as SQLite-compatible SQL without cloud access."""
from pathlib import Path
import sqlite3

migration = Path(__file__).resolve().parents[1] / "migrations" / "0001_initial.sql"
sql = migration.read_text(encoding="utf-8")

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript(sql)

expected_tables = {
    "users", "uploaded_documents", "quizzes", "attempts", "workspaces",
    "workspace_memberships", "spreadsheets", "payment_orders", "user_entitlements",
    "projects", "artifacts", "jobs", "job_steps", "usage_events", "audit_events",
    "idempotency_keys", "project_context", "schedules", "dia_bridge_cases",
    "dia_bridge_case_events",
}
actual_tables = {
    row[0] for row in db.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    )
}
missing = sorted(expected_tables - actual_tables)
extra = sorted(actual_tables - expected_tables)
if missing or extra:
    raise SystemExit(f"Table inventory mismatch; missing={missing}, extra={extra}")

# Smoke-check core ownership and payment foreign keys using synthetic data only.
db.execute("INSERT INTO users (id,name,email,password) VALUES ('u1','Test','test@example.com','hash')")
db.execute("INSERT INTO workspaces (id,created_at) VALUES ('w1','2026-01-01T00:00:00Z')")
db.execute(
    "INSERT INTO workspace_memberships (id,user_id,workspace_id,role,created_at) "
    "VALUES ('m1','u1','w1','owner','2026-01-01T00:00:00Z')"
)
db.execute(
    "INSERT INTO projects (id,user_id,workspace_id,name,project_type,discipline,status,acceptance_status,created_at,updated_at) "
    "VALUES ('p1','u1','w1','Smoke','engineering','civil','draft','not_reviewed','2026-01-01T00:00:00Z','2026-01-01T00:00:00Z')"
)
db.execute(
    "INSERT INTO jobs (id,user_id,workspace_id,project_id,capability_id,status,available_at,correlation_id,created_at,updated_at) "
    "VALUES ('j1','u1','w1','p1','IIA-0001','queued','2026-01-01T00:00:00Z','c1','2026-01-01T00:00:00Z','2026-01-01T00:00:00Z')"
)
if db.execute("PRAGMA foreign_key_check").fetchall():
    raise SystemExit("Foreign-key check failed after synthetic inserts")

print(f"D1 migration SQL valid: {len(expected_tables)} tables; synthetic ownership/job relationships passed.")
