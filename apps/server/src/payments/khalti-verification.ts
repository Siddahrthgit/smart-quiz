export type KhaltiLookupPayload = {
  pidx?: string;
  total_amount?: number;
  purchase_order_id?: string;
  status?: string;
  transaction_id?: string;
  refunded?: boolean;
};

export type KhaltiVerificationExpectation = {
  pidx: string;
  purchaseOrderId: string;
  amount: number;
};

export type KhaltiVerificationResult =
  | { ok: true; status: string; transactionId?: string }
  | { ok: false; reason: "pidx_mismatch" | "purchase_order_mismatch" | "amount_mismatch" | "refunded" | "missing_status" | "missing_transaction_id" };

/** Validate every identity/value field returned by Khalti before any entitlement is granted. */
export function validateKhaltiLookup(
  payment: KhaltiLookupPayload,
  expected: KhaltiVerificationExpectation,
): KhaltiVerificationResult {
  if (payment.pidx !== expected.pidx) return { ok: false, reason: "pidx_mismatch" };
  if (payment.purchase_order_id !== expected.purchaseOrderId) return { ok: false, reason: "purchase_order_mismatch" };
  if (!Number.isSafeInteger(payment.total_amount) || payment.total_amount !== expected.amount) {
    return { ok: false, reason: "amount_mismatch" };
  }
  if (payment.refunded === true) return { ok: false, reason: "refunded" };
  if (typeof payment.status !== "string" || !payment.status.trim()) return { ok: false, reason: "missing_status" };
  if (payment.status === "Completed" && (typeof payment.transaction_id !== "string" || !payment.transaction_id.trim())) {
    return { ok: false, reason: "missing_transaction_id" };
  }
  return {
    ok: true,
    status: payment.status,
    transactionId: typeof payment.transaction_id === "string" ? payment.transaction_id : undefined,
  };
}
