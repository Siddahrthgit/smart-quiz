# IIA shutdown resilience and disaster recovery

## What this protects against

The app's Docker restart policy (unless-stopped) can restart a container after a host reboot, provided Docker starts and the service was not explicitly stopped. Named Docker volumes preserve /app/data and /app/uploads across container replacement. Neither feature protects against VPS loss, disk failure, deleted volumes, expired hosting, or a long shutdown.

## Recovery targets

- Source of truth: private GitHub repository Siddahrthgit/smart-quiz.
- Rebuildable runtime: Docker image produced by CI / GitHub Container Registry.
- Persistent user data: Docker volumes iia_data and uploads_data; back these up independently.
- Secrets: store separately in a password manager / deployment secret store. Never commit .env, API keys, JWT secrets, payment secrets, or backup credentials.
- DNS: keep registrar/DuckDNS access and domain configuration outside the VPS.

## Routine backup

From the deployment directory on the VPS:

    mkdir -p backups
    chmod 700 backups
    bash ops/backup-iia.sh

The script archives /app/data and /app/uploads, validates the gzip stream, writes a SHA-256 checksum, and applies local retention. It intentionally does not claim that a local backup is disaster recovery. Copy each archive and checksum to independent off-site storage (for example, a private object-storage bucket in a different provider/account) and verify that upload succeeded. Do not store backup credentials in this repository.

Recommended cadence: daily backups, retain 14 daily copies locally and at least 30 days off-site. Before major deployments, take a manual backup. Periodically download one archive and perform a test restore into a separate staging volume.\n\n### Install the daily systemd timer on the VPS\n\nAfter the branch has been deployed to /home/deploy/iia, check that the deploy user can run Docker and that the Compose file is present. Then install and enable the included timer:\n\n    sudo install -m 0644 ops/systemd/iia-backup.service /etc/systemd/system/iia-backup.service\n    sudo install -m 0644 ops/systemd/iia-backup.timer /etc/systemd/system/iia-backup.timer\n    sudo systemctl daemon-reload\n    sudo systemctl enable --now iia-backup.timer\n    systemctl list-timers iia-backup.timer\n\nRun a one-time test and inspect its result before relying on the schedule:\n\n    sudo systemctl start iia-backup.service\n    sudo systemctl status iia-backup.service --no-pager\n    sudo journalctl -u iia-backup.service -n 100 --no-pager\n\nThis creates daily local backups at approximately 02:20 UTC. It does not copy backups off-site; configure and verify that separately. The timer must be installed on the VPS and is not active just because the files exist in GitHub.

## Startup and health verification

After reboot or a long shutdown:

    docker compose up -d
    docker compose ps
    docker compose logs --tail=200 app
    curl --fail --show-error https://integratedia.duckdns.org/api/health

The public health check should be monitored from a service independent of this VPS. An external monitor can detect downtime, but it cannot revive a powered-off VPS unless the hosting provider exposes a supported power-on API and credentials are configured securely.

## Restore procedure

1. Provision a healthy replacement VPS, install Docker and the Compose plugin, and restore DNS / TLS / reverse-proxy configuration.
2. Clone the private repository at a known-good commit. Retrieve secrets from the separate secret store; do not restore secrets from a source archive.
3. Verify the backup checksum with sha256sum -c iia-data-<timestamp>.tar.gz.sha256.
4. Create the Compose volumes by starting the service once, then stop it: docker compose up -d followed by docker compose down. Confirm volumes are present before proceeding.
5. Extract the archive into the named volumes using a temporary container or a controlled restore script. Preserve ownership/permissions and never overwrite a production volume until a backup has been validated.
6. Start the app, inspect logs, and verify health, sign-in, upload/download, chat, exam generation, and business checkout in staging before changing public DNS.
7. Keep the old VPS and original backup untouched until the replacement has passed verification.

## Availability limitation

A single VPS cannot serve requests while powered off. To remain online during a long VPS shutdown, run the production service on a second independent host or managed platform and move persistent state to a separately managed database/object store. A DNS change alone does not create a standby service. Do not claim high availability until failover has been tested.

## Operational guardrails

- Do not run docker volume prune, docker system prune --volumes, or delete iia_data / uploads_data as routine cleanup.
- Keep the root disk below 80% use; Docker build cache and old images can fill the disk and prevent deployment.
- Use a tested deployment rollback image/tag rather than relying only on latest.
- After every restore drill, record the recovery time and any missing data.
