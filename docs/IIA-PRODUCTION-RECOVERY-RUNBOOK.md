# IIA Production Recovery Runbook

## Canonical state

Production canonical application state is `/app/data/iia.sqlite` inside the `iia_data` Docker volume. Uploaded/generated artifacts are in `/app/uploads` inside `uploads_data`.

## Before migration

1. Stop the IIA app during the controlled maintenance window.
2. Run `migrate-json-to-sqlite.cjs`; it refuses to overwrite an existing SQLite database with a different source snapshot.
3. Run `migrate-sqlite-v2.cjs` and verify `PRAGMA integrity_check` and `PRAGMA foreign_key_check`.

## Backup

Use a temporary container with the same compose volumes and copy the SQLite file to a protected backup location. Keep the JSON pre-migration backups created by the migration script until the SQLite database has passed production verification.

Example from `/home/deploy/iia`:

```bash
docker compose stop app
docker compose run --rm --no-deps app sh -lc \'test -f /app/data/iia.sqlite && cp /app/data/iia.sqlite /app/data/iia.sqlite.backup-$(date -u +%Y%m%dT%H%M%SZ)\'
docker compose up -d app
```

The backup must be copied off the VPS for disaster recovery; a backup in the same Docker volume is not sufficient protection against volume loss.

## Restore

1. Stop the app.
2. Preserve the damaged database as a forensic copy.
3. Restore the selected known-good SQLite backup to `/app/data/iia.sqlite`.
4. Run `PRAGMA integrity_check` and `PRAGMA foreign_key_check`.
5. Start the app and verify `/api/health`, authentication, entitlement lookup, project lookup, and job lookup.

Never restore a backup over a running SQLite writer.

## Rollback

Application rollback and database rollback are separate decisions. A previous Docker image may be started only if its schema is compatible with the current SQLite `PRAGMA user_version`. Never roll a database backward to an older schema without an explicit reverse migration.

## Operational safeguards

- Production startup requires `IIA_DATA_BACKEND=sqlite` and an existing SQLite database.
- The deployment workflow performs the controlled migration before starting the new application.
- JSON persistence remains available only for compatibility/development.
- Gemini credentials remain server-side and are never copied into the browser.
- Payment fulfilment remains server-verified; client success responses do not grant entitlement.
