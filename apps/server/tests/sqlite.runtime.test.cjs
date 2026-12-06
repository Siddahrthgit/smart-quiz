const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

test("SQLite runtime preserves store data and uses relational persistence", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iia-sqlite-runtime-"));
  const dataFile = path.join(dir, "store.json");
  const paymentsFile = path.join(dir, "payments.json");
  const sqliteFile = path.join(dir, "iia.sqlite");

  fs.writeFileSync(dataFile, JSON.stringify({
    users: [{ id: "u1", name: "User One", email: "u1@example.com", password: "hash" }],
    quizzes: [{ id: "q1", title: "Test", description: "Test", questions: [], ownerUserId: "u1" }],
    attempts: [],
    uploadedDocuments: [],
    spreadsheets: [],
    workspaceMemberships: [{ id: "m1", userId: "u1", workspaceId: "w1", role: "owner", createdAt: new Date().toISOString() }]
  }));
  fs.writeFileSync(paymentsFile, JSON.stringify({ orders: [], entitlements: [] }));

  const migration = spawnSync(process.execPath, ["scripts/migrate-json-to-sqlite.cjs"], {
    cwd: path.resolve(__dirname, ".."),
    env: { ...process.env, DATA_FILE: dataFile, PAYMENTS_DATA_FILE: paymentsFile, SQLITE_DATA_FILE: sqliteFile },
    encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr);
  assert.equal(fs.existsSync(sqliteFile), true);

  // Bring the test database to the same schema level used by the application,
  // including the project/job control-plane tables exercised below.
  for (const script of ["migrate-sqlite-v2.cjs", "migrate-sqlite-v3.cjs", "migrate-sqlite-v4.cjs", "migrate-sqlite-v5.cjs"]) {
    const upgrade = spawnSync(process.execPath, [`scripts/${script}`], {
      cwd: path.resolve(__dirname, ".."),
      env: { ...process.env, DATA_FILE: dataFile, PAYMENTS_DATA_FILE: paymentsFile, SQLITE_DATA_FILE: sqliteFile },
      encoding: "utf8",
    });
    assert.equal(upgrade.status, 0, upgrade.stderr);
  }

  process.env.IIA_DATA_BACKEND = "sqlite";
  process.env.DATA_FILE = dataFile;
  process.env.PAYMENTS_DATA_FILE = paymentsFile;
  process.env.SQLITE_DATA_FILE = sqliteFile;

  const store = require("../dist/data/store.js");
  assert.equal(store.findUserByEmail("U1@EXAMPLE.COM").id, "u1");
  assert.equal(store.getQuizById("q1").ownerUserId, "u1");

  // Legacy snapshot writes must not cascade-delete records owned by the newer
  // project/job control plane when they persist an unrelated quiz update.
  const architecture = require("../dist/data/architecture.runtime.js");
  const project = architecture.createProject({
    userId: "u1",
    workspaceId: "w1",
    name: "Preservation check",
    projectType: "engineering",
    discipline: "civil",
  });
  assert.ok(project?.id);
  assert.throws(() => architecture.createJob({
    userId: "u1", workspaceId: "w1", projectId: project.id, capabilityId: "IIA-0002",
    input: { message: "Try a planned capability." },
  }), /not registered as executable/i);

  store.createQuiz({
    title: "Persisted",
    description: "SQLite",
    questions: [],
    ownerUserId: "u1",
    sourceDocumentId: "",
  });
  assert.equal(
    architecture.getProject(project.id, "u1")?.id,
    project.id,
    "a legacy store write must preserve projects and their workspace/user parents",
  );

  // Artifact downloads are allowed only after the stored bytes pass SHA-256
  // and size verification; a changed file must never be marked verified.
  const { createHash } = require("node:crypto");
  const artifactFile = path.join(dir, "verified-artifact.txt");
  const artifactBytes = Buffer.from("verified output");
  fs.writeFileSync(artifactFile, artifactBytes);
  const artifact = architecture.createArtifact({
    userId: "u1",
    workspaceId: "w1",
    projectId: project.id,
    kind: "test",
    name: "verified-artifact.txt",
    mimeType: "text/plain",
    storagePath: artifactFile,
    contentSha256: createHash("sha256").update(artifactBytes).digest("hex"),
    sizeBytes: artifactBytes.length,
  });
  assert.equal(artifact.verification_status, "unverified");
  const verifiedArtifact = architecture.verifyArtifact(artifact.id, "u1", "verified");
  assert.equal(verifiedArtifact.verification_status, "verified");

  const tamperedFile = path.join(dir, "tampered-artifact.txt");
  fs.writeFileSync(tamperedFile, "original");
  const tamperedBytes = Buffer.from("original");
  const tamperedArtifact = architecture.createArtifact({
    userId: "u1",
    workspaceId: "w1",
    projectId: project.id,
    kind: "test",
    name: "tampered-artifact.txt",
    mimeType: "text/plain",
    storagePath: tamperedFile,
    contentSha256: createHash("sha256").update(tamperedBytes).digest("hex"),
    sizeBytes: tamperedBytes.length,
  });
  fs.writeFileSync(tamperedFile, "changed");
  assert.throws(
    () => architecture.verifyArtifact(tamperedArtifact.id, "u1", "verified"),
    /content hash verification failed/,
  );
  assert.equal(architecture.getArtifact(tamperedArtifact.id, "u1").verification_status, "unverified");

  // Exercise the production SQLite payment path, not only the JSON test adapter.
  const paymentsModulePath = require.resolve("../dist/data/payments.store.js");
  delete require.cache[paymentsModulePath];
  const payments = require(paymentsModulePath);
  const firstOrder = payments.createKhaltiOrder("u1");
  assert.equal(firstOrder.amount, 50000);
  assert.ok(payments.attachKhaltiCheckout(firstOrder.id, "sqlite-pidx-1", "https://test-pay.khalti.com/?pidx=sqlite-pidx-1"));
  const firstEntitlement = payments.completeKhaltiOrder(firstOrder.id, "sqlite-txn-1");
  assert.ok(firstEntitlement);
  assert.equal(payments.hasActiveEntitlement("u1"), true);
  const firstExpiry = firstEntitlement.expiresAt;
  assert.equal(payments.completeKhaltiOrder(firstOrder.id, "sqlite-txn-1").expiresAt, firstExpiry);

  const renewal = payments.createKhaltiOrder("u1");
  assert.ok(payments.attachKhaltiCheckout(renewal.id, "sqlite-pidx-2", "https://test-pay.khalti.com/?pidx=sqlite-pidx-2"));
  const renewedEntitlement = payments.completeKhaltiOrder(renewal.id, "sqlite-txn-2");
  assert.equal(Date.parse(renewedEntitlement.expiresAt) - Date.parse(firstExpiry), 30 * 24 * 60 * 60 * 1000);
  assert.equal(payments.findKhaltiOrderForUser(renewal.id, "another-user"), undefined);

  // Pending NPR 1,500 and NPR 1,200 orders created before the price change remain verifiable.
  const legacy1500Order = payments.createKhaltiOrder("u1", 150000);
  assert.ok(payments.attachKhaltiCheckout(legacy1500Order.id, "sqlite-pidx-legacy-1500", "https://test-pay.khalti.com/?pidx=sqlite-pidx-legacy-1500"));
  const legacy1500Entitlement = payments.completeKhaltiOrder(legacy1500Order.id, "legacy-1500-txn");
  assert.ok(legacy1500Entitlement);
  const legacyOrder = payments.createKhaltiOrder("u1", 120000);
  assert.ok(payments.attachKhaltiCheckout(legacyOrder.id, "sqlite-pidx-legacy", "https://test-pay.khalti.com/?pidx=sqlite-pidx-legacy"));
  const legacyEntitlement = payments.completeKhaltiOrder(legacyOrder.id, "legacy-txn");
  assert.ok(legacyEntitlement);
  assert.equal(payments.findKhaltiOrderForUser(legacyOrder.id, "u1").status, "completed");
  assert.equal(
    Date.parse(legacyEntitlement.expiresAt) - Date.parse(legacy1500Entitlement.expiresAt),
    30 * 24 * 60 * 60 * 1000,
  );

  delete require.cache[paymentsModulePath];
  const reloadedPayments = require(paymentsModulePath);
  assert.equal(reloadedPayments.getUserEntitlement("u1").expiresAt, legacyEntitlement.expiresAt);
  assert.equal(reloadedPayments.findKhaltiOrderForUser(firstOrder.id, "u1").status, "completed");

  // Compatibility snapshot writes may update rows but must not erase newer ledger entries.
  const sqliteRuntime = require("../dist/data/sqlite.runtime.js");
  const paymentSnapshotBefore = sqliteRuntime.loadRuntimePayments();
  sqliteRuntime.saveRuntimePayments({
    orders: paymentSnapshotBefore.orders.slice(0, 1),
    entitlements: paymentSnapshotBefore.entitlements,
  });
  const paymentSnapshotAfter = sqliteRuntime.loadRuntimePayments();
  assert.equal(paymentSnapshotAfter.orders.length, paymentSnapshotBefore.orders.length);
  assert.equal(paymentSnapshotAfter.entitlements.length, paymentSnapshotBefore.entitlements.length);

  // Expired workers are reclaimed, and fencing prevents a stale worker from completing.
  const leaseJob = architecture.createJob({
    userId: "u1",
    workspaceId: "w1",
    projectId: project.id,
    capabilityId: "IIA-0001",
    input: { message: "lease recovery test" },
  });
  const firstClaim = architecture.claimNextJob("worker-one", 15);
  assert.equal(firstClaim.id, leaseJob.id);
  assert.ok(firstClaim.claim_token);
  const leaseDb = new (require("node:sqlite").DatabaseSync)(sqliteFile);
  leaseDb.prepare("UPDATE jobs SET lease_expires_at=? WHERE id=?")
    .run(new Date(Date.now() - 1000).toISOString(), leaseJob.id);
  leaseDb.close();

  const secondClaim = architecture.claimNextJob("worker-two", 15);
  assert.equal(secondClaim.id, leaseJob.id);
  assert.notEqual(secondClaim.claim_token, firstClaim.claim_token);
  assert.equal(
    architecture.renewJobLease(leaseJob.id, "u1", "worker-one", firstClaim.claim_token, 15),
    false,
  );
  assert.equal(
    architecture.completeJob(leaseJob.id, "u1", undefined, firstClaim.claim_token),
    undefined,
  );
  const completedLeaseJob = architecture.completeJob(leaseJob.id, "u1", undefined, secondClaim.claim_token);
  assert.equal(completedLeaseJob.status, "completed");

  // Specialist sub-steps must be fenced by the parent job's current lease.
  const roleJob = architecture.createJob({
    userId: "u1",
    workspaceId: "w1",
    projectId: project.id,
    capabilityId: "IIA-0090",
    input: {
      message: "Audit API authorization",
      agentWorkflow: { taskType: "audit", roleIds: ["system-auditor", "security-engineer"] },
    },
    maxAttempts: 2,
  });
  const staleRoleClaim = architecture.claimNextJob("role-worker-old", 15);
  assert.equal(staleRoleClaim.id, roleJob.id);
  const expireRoleLease = new (require("node:sqlite").DatabaseSync)(sqliteFile);
  expireRoleLease.prepare("UPDATE jobs SET lease_expires_at=? WHERE id=?")
    .run(new Date(Date.now() - 1000).toISOString(), roleJob.id);
  expireRoleLease.close();
  const freshRoleClaim = architecture.claimNextJob("role-worker-new", 15);
  assert.equal(freshRoleClaim.id, roleJob.id);
  const { executeIiaRoleWorkflow, listIiaWorkflowSteps } = require("../dist/agents/role-workflow.js");
  let staleRunnerCalls = 0;
  await assert.rejects(
    executeIiaRoleWorkflow(staleRoleClaim, async () => {
      staleRunnerCalls += 1;
      return { reply: "should not run", sources: [], researched: false, model: "test" };
    }),
    /lease was lost/i,
  );
  assert.equal(staleRunnerCalls, 0, "a stale worker must not start a specialist step");
  const staleArtifactPath = path.join(dir, "stale-worker-artifact.txt");
  const staleArtifactBytes = Buffer.from("stale output");
  fs.writeFileSync(staleArtifactPath, staleArtifactBytes);
  assert.throws(() => architecture.createArtifact({
    userId: "u1", workspaceId: "w1", projectId: project.id, jobId: roleJob.id,
    jobClaimToken: staleRoleClaim.claim_token, kind: "test", name: "stale.txt", mimeType: "text/plain",
    storagePath: staleArtifactPath,
    contentSha256: require("node:crypto").createHash("sha256").update(staleArtifactBytes).digest("hex"),
    sizeBytes: staleArtifactBytes.length,
  }), /lease was lost/i);
  const workflowResult = await executeIiaRoleWorkflow(freshRoleClaim, async () => ({
    reply: "audited", sources: [], researched: false, model: "test-model",
  }));
  assert.match(workflowResult.reply, /Independent QA review/);
  assert.equal(listIiaWorkflowSteps(roleJob.id).filter((step) => step.status === "completed").length, 3);
  const validArtifactPath = path.join(dir, "fresh-worker-artifact.txt");
  const validArtifactBytes = Buffer.from("fresh output");
  fs.writeFileSync(validArtifactPath, validArtifactBytes);
  const validArtifact = architecture.createArtifact({
    userId: "u1", workspaceId: "w1", projectId: project.id, jobId: roleJob.id,
    jobClaimToken: freshRoleClaim.claim_token, kind: "test", name: "fresh.txt", mimeType: "text/plain",
    storagePath: validArtifactPath,
    contentSha256: require("node:crypto").createHash("sha256").update(validArtifactBytes).digest("hex"),
    sizeBytes: validArtifactBytes.length,
  });
  const unverifiedArtifact = architecture.createArtifact({
    userId: "u1", workspaceId: "w1", projectId: project.id, jobId: roleJob.id,
    kind: "test", name: "unverified.txt", mimeType: "text/plain",
  });
  assert.throws(
    () => architecture.completeJob(roleJob.id, "u1", unverifiedArtifact.id, freshRoleClaim.claim_token),
    /verified artifact/i,
  );
  assert.equal(architecture.verifyArtifact(validArtifact.id, "u1", "verified", freshRoleClaim.claim_token).verification_status, "verified");
  assert.equal(architecture.completeJob(roleJob.id, "u1", validArtifact.id, freshRoleClaim.claim_token).status, "completed");

  // A scheduled paid capability must be paused if its entitlement expires before execution.
  const scheduler = require("../dist/data/scheduler.runtime.js");
  const scheduledPaidJob = scheduler.createSchedule({
    userId: "u1",
    workspaceId: "w1",
    projectId: project.id,
    name: "Paid book workflow",
    kind: "once",
    runAt: new Date(Date.now() - 1000).toISOString(),
    capabilityId: "IIA-0012",
    jobInput: { message: "Prepare a short book draft." },
  });
  assert.equal(scheduledPaidJob.status, "active");
  const paidQueuedJob = architecture.createJob({
    userId: "u1", workspaceId: "w1", projectId: project.id, capabilityId: "IIA-0016",
    input: { message: "Prepare an evidence analysis." },
  });
  const paidApprovalJob = architecture.createJob({
    userId: "u1", workspaceId: "w1", projectId: project.id, capabilityId: "IIA-0012",
    input: { message: "Prepare a short book draft." }, requiresApproval: false,
  });
  assert.equal(paidApprovalJob.status, "waiting_approval", "capability policy must enforce approval even if caller omits it");
  const expireEntitlement = new (require("node:sqlite").DatabaseSync)(sqliteFile);
  expireEntitlement.prepare("UPDATE user_entitlements SET expires_at=? WHERE user_id=? AND plan_key=?")
    .run(new Date(Date.now() - 1000).toISOString(), "u1", "iia_unlimited");
  expireEntitlement.close();
  assert.deepEqual(scheduler.claimDueSchedules(10), []);
  assert.equal(scheduler.getSchedule(scheduledPaidJob.id, "u1").status, "paused");
  assert.throws(() => architecture.approveJob(paidApprovalJob.id, "u1", true), /active IIA subscription/i);
  assert.equal(architecture.getJob(paidApprovalJob.id, "u1").status, "waiting_approval");
  assert.equal(architecture.claimNextJob("expired-entitlement-worker"), undefined);
  assert.equal(architecture.getJob(paidQueuedJob.id, "u1").status, "failed");
  assert.equal(architecture.getJob(paidQueuedJob.id, "u1").failure_code, "ENTITLEMENT_EXPIRED");
  const corruptEntitlement = new (require("node:sqlite").DatabaseSync)(sqliteFile);
  corruptEntitlement.prepare("UPDATE user_entitlements SET expires_at=? WHERE user_id=? AND plan_key=?")
    .run("not-a-date", "u1", "iia_unlimited");
  corruptEntitlement.close();
  assert.throws(() => architecture.createJob({
    userId: "u1", workspaceId: "w1", projectId: project.id, capabilityId: "IIA-0016",
    input: { message: "Corrupt expiry must fail closed." },
  }), /active IIA subscription/i);
  assert.equal(architecture.listJobs("u1", "w1").some((job) => job.capability_id === "IIA-0012" && job.id !== paidApprovalJob.id), false);

  const check = spawnSync(process.execPath, ["-e", `
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(process.env.SQLITE_DATA_FILE, { readOnly: true });
    console.log(JSON.stringify({
      users: db.prepare("SELECT COUNT(*) n FROM users").get().n,
      quizzes: db.prepare("SELECT COUNT(*) n FROM quizzes").get().n,
      integrity: db.prepare("PRAGMA integrity_check").get().integrity_check
    }));
    db.close();
  `], { env: process.env, encoding: "utf8" });
  assert.equal(check.status, 0, check.stderr);
  const result = JSON.parse(check.stdout.trim());
  assert.equal(result.users, 1);
  assert.equal(result.quizzes, 2);
  assert.equal(result.integrity, "ok");
});
