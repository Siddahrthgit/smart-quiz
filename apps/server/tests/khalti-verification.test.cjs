const test = require("node:test");
const assert = require("node:assert/strict");
const { validateKhaltiLookup } = require("../dist/payments/khalti-verification.js");

const expected = { pidx: "pidx-123", purchaseOrderId: "IIA-order-123", amount: 150000 };

test("Khalti lookup must match pidx, purchase order, amount and transaction", () => {
  assert.deepEqual(validateKhaltiLookup({
    pidx: "pidx-123",
    purchase_order_id: "IIA-order-123",
    total_amount: 150000,
    status: "Completed",
    transaction_id: "txn-123",
    refunded: false,
  }, expected), { ok: true, status: "Completed", transactionId: "txn-123" });
});

test("Khalti lookup rejects missing or mismatched identity and amount fields", () => {
  assert.deepEqual(validateKhaltiLookup({ pidx: "other", purchase_order_id: "IIA-order-123", total_amount: 150000, status: "Completed", transaction_id: "txn-123" }, expected), { ok: false, reason: "pidx_mismatch" });
  assert.deepEqual(validateKhaltiLookup({ pidx: "pidx-123", total_amount: 150000, status: "Completed", transaction_id: "txn-123" }, expected), { ok: false, reason: "purchase_order_mismatch" });
  assert.deepEqual(validateKhaltiLookup({ pidx: "pidx-123", purchase_order_id: "IIA-order-123", total_amount: 120000, status: "Completed", transaction_id: "txn-123" }, expected), { ok: false, reason: "amount_mismatch" });
  assert.deepEqual(validateKhaltiLookup({ pidx: "pidx-123", purchase_order_id: "IIA-order-123", total_amount: 150000, status: "Completed" }, expected), { ok: false, reason: "missing_transaction_id" });
});

test("Khalti lookup rejects refunded payments and missing status", () => {
  assert.deepEqual(validateKhaltiLookup({ pidx: "pidx-123", purchase_order_id: "IIA-order-123", total_amount: 150000, status: "Completed", transaction_id: "txn-123", refunded: true }, expected), { ok: false, reason: "refunded" });
  assert.deepEqual(validateKhaltiLookup({ pidx: "pidx-123", purchase_order_id: "IIA-order-123", total_amount: 150000, transaction_id: "txn-123" }, expected), { ok: false, reason: "missing_status" });
});
