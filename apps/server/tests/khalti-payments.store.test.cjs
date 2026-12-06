const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

test("Khalti fulfilment is idempotent and renewals extend access by 30 days", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "iia-khalti-ledger-"));
  const previousPath = process.env.PAYMENTS_DATA_FILE;
  const dataFile = path.join(directory, "payments.json");
  process.env.PAYMENTS_DATA_FILE = dataFile;

  const modulePath = require.resolve("../dist/data/payments.store.js");
  delete require.cache[modulePath];
  const store = require(modulePath);
  const firstOrder = store.createKhaltiOrder("user-123", 50000);
  assert.equal(firstOrder.status, "creating");
  store.attachKhaltiCheckout(firstOrder.id, "pidx-first", "https://test-pay.khalti.com/?pidx=pidx-first");

  const firstEntitlement = store.completeKhaltiOrder(firstOrder.id, "txn-first");
  assert.ok(firstEntitlement);
  assert.equal(store.hasActiveEntitlement("user-123"), true);
  assert.equal(Date.parse(firstEntitlement.expiresAt) - Date.parse(firstEntitlement.startsAt), 30 * 24 * 60 * 60 * 1000);

  const firstExpiry = firstEntitlement.expiresAt;
  const duplicateFulfilment = store.completeKhaltiOrder(firstOrder.id, "txn-first");
  assert.equal(duplicateFulfilment.expiresAt, firstExpiry);

  // Every successful renewal must use the current IIA Pro price.
  const secondOrder = store.createKhaltiOrder("user-123", 50000);
  store.attachKhaltiCheckout(secondOrder.id, "pidx-second", "https://test-pay.khalti.com/?pidx=pidx-second");
  const duplicatePidxOrder = store.createKhaltiOrder("user-123", 50000);
  assert.equal(
    store.attachKhaltiCheckout(duplicatePidxOrder.id, "pidx-first", "https://test-pay.khalti.com/?pidx=pidx-first"),
    undefined,
  );
  const renewedEntitlement = store.completeKhaltiOrder(secondOrder.id, "txn-second");
  assert.ok(renewedEntitlement);
  assert.equal(
    Date.parse(renewedEntitlement.expiresAt) - Date.parse(firstExpiry),
    30 * 24 * 60 * 60 * 1000,
  );
  assert.equal(store.findKhaltiOrderForUser(secondOrder.id, "another-user"), undefined);

  // Existing pending NPR 1,500 and NPR 1,200 orders remain verifiable after the price change.
  const legacy1500Order = store.createKhaltiOrder("user-123", 150000);
  store.attachKhaltiCheckout(legacy1500Order.id, "pidx-legacy-1500", "https://test-pay.khalti.com/?pidx=pidx-legacy-1500");
  const legacy1500Entitlement = store.completeKhaltiOrder(legacy1500Order.id, "txn-legacy-1500");
  assert.ok(legacy1500Entitlement);
  assert.equal(legacy1500Order.status, "completed");
  const legacyOrder = store.createKhaltiOrder("user-123", 120000);
  store.attachKhaltiCheckout(legacyOrder.id, "pidx-legacy", "https://test-pay.khalti.com/?pidx=pidx-legacy");
  const legacyEntitlement = store.completeKhaltiOrder(legacyOrder.id, "txn-legacy");
  assert.ok(legacyEntitlement);
  assert.equal(legacyOrder.status, "completed");
  assert.equal(
    Date.parse(legacyEntitlement.expiresAt) - Date.parse(legacy1500Entitlement.expiresAt),
    30 * 24 * 60 * 60 * 1000,
  );

  delete require.cache[modulePath];
  const reloaded = require(modulePath);
  assert.equal(reloaded.paymentOrders.find((order) => order.id === firstOrder.id).status, "completed");
  assert.equal(reloaded.getUserEntitlement("user-123").expiresAt, legacyEntitlement.expiresAt);

  delete require.cache[modulePath];
  if (previousPath === undefined) delete process.env.PAYMENTS_DATA_FILE;
  else process.env.PAYMENTS_DATA_FILE = previousPath;
  fs.rmSync(directory, { recursive: true, force: true });
  t.after(() => {
    delete require.cache[modulePath];
    if (previousPath === undefined) delete process.env.PAYMENTS_DATA_FILE;
    else process.env.PAYMENTS_DATA_FILE = previousPath;
    fs.rmSync(directory, { recursive: true, force: true });
  });
});
