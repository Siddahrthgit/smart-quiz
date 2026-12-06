import { Router, Request } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { validateKhaltiLookup, type KhaltiLookupPayload } from "../payments/khalti-verification";
import { resolveKhaltiApiBaseUrl } from "../payments/khalti-config";
import {
  attachKhaltiCheckout,
  completeKhaltiOrder,
  createKhaltiOrder,
  findKhaltiOrderByPidx,
  findKhaltiOrderForUser,
  getUserEntitlement,
  hasActiveEntitlement,
  markKhaltiOrderFailed,
  IIA_PRO_AMOUNT,
} from "../data/payments.store";

const router = Router();
const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many payment attempts. Please wait before trying again." },
});

const statusLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many payment status checks. Please wait before trying again." },
});

const PLAN_AMOUNT = IIA_PRO_AMOUNT;
const LEGACY_PLAN_AMOUNTS = [150000, 120000];
const PLAN_NAME = "Dia Pro - 30 days";

function getKhaltiConfig() {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  const apiBase = resolveKhaltiApiBaseUrl();
  if (!secretKey || !apiBase) return undefined;
  return { secretKey, apiBase };
}

function getPublicUrl() {
  const publicUrl = (process.env.IIA_PUBLIC_URL || "https://dia4ai.com").replace(/\/+$/, "");
  const parsed = new URL(publicUrl);
  const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("IIA_PUBLIC_URL must not contain credentials, query parameters or fragments.");
  }
  if (process.env.NODE_ENV === "production" && (parsed.protocol !== "https:" || localHost)) {
    throw new Error("Production IIA_PUBLIC_URL must be a public HTTPS origin.");
  }
  if (parsed.protocol !== "https:" && !localHost) throw new Error("IIA_PUBLIC_URL must use HTTPS.");
  return publicUrl;
}

async function lookupKhaltiPayment(pidx: string) {
  const config = getKhaltiConfig();
  if (!config) throw new Error("Khalti payment verification is not configured.");
  const response = await fetch(`${config.apiBase}/epayment/lookup/`, {
    method: "POST",
    headers: { Authorization: `key ${config.secretKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ pidx }),
    signal: AbortSignal.timeout(12000),
  });
  const payload = await response.json().catch(() => ({})) as KhaltiLookupPayload;
  if (!response.ok) {
    const error = new Error(`Khalti lookup failed with HTTP ${response.status}`);
    (error as Error & { status?: number }).status = 502;
    throw error;
  }
  return payload;
}

async function verifyAndFulfil(pidx: string) {
  const order = findKhaltiOrderByPidx(pidx);
  if (!order) return { result: "unrecognized" as const };
  if (order.status === "completed") return { result: "completed" as const, order };
  if (order.status !== "pending") return { result: order.status as "failed" | "verification_failed" | "creating", order };

  const payment = await lookupKhaltiPayment(pidx);
  const verification = validateKhaltiLookup(payment, {
    pidx,
    purchaseOrderId: order.purchaseOrderId,
    amount: order.amount,
  });
  if (![PLAN_AMOUNT, ...LEGACY_PLAN_AMOUNTS].includes(order.amount) || !verification.ok) {
    markKhaltiOrderFailed(order.id, true);
    return { result: "verification_failed" as const, order };
  }
  if (verification.status === "Completed") {
    const entitlement = completeKhaltiOrder(order.id, verification.transactionId);
    if (!entitlement) {
      markKhaltiOrderFailed(order.id, true);
      return { result: "verification_failed" as const, order };
    }
    return { result: "completed" as const, order };
  }
  if (["Expired", "User canceled", "Refunded"].includes(verification.status)) {
    markKhaltiOrderFailed(order.id);
    return { result: "failed" as const, order };
  }
  return { result: "pending" as const, order };
}

router.post("/khalti/initiate", requireAuth, checkoutLimiter, async (req, res) => {
  const user = (req as Request & { user?: { id?: string } }).user;
  const userId = user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  if (process.env.DIA_PRO_CHECKOUT_ENABLED !== "true") return res.status(503).json({ message: "Dia Pro checkout is disabled until subscription, refund and entitlement verification is approved." });
  const config = getKhaltiConfig();
  if (!config) return res.status(503).json({ message: "Khalti checkout is not configured. Add a server-side KHALTI_SECRET_KEY and valid KHALTI_API_BASE_URL." });

  let publicUrl: string;
  try { publicUrl = getPublicUrl(); }
  catch { return res.status(500).json({ message: "IIA public HTTPS URL is not configured safely." }); }

  const order = createKhaltiOrder(userId, PLAN_AMOUNT);
  try {
    const response = await fetch(`${config.apiBase}/epayment/initiate/`, {
      method: "POST",
      headers: { Authorization: `key ${config.secretKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        return_url: `${publicUrl}/api/payments/khalti/return`,
        website_url: publicUrl,
        amount: PLAN_AMOUNT,
        purchase_order_id: order.purchaseOrderId,
        purchase_order_name: PLAN_NAME,
      }),
      signal: AbortSignal.timeout(12000),
    });
    const payload = await response.json().catch(() => ({})) as { pidx?: string; payment_url?: string; detail?: string; error?: string };
    let paymentUrl: URL | undefined;
    try { if (typeof payload.payment_url === "string") paymentUrl = new URL(payload.payment_url); } catch { /* invalid provider URL */ }
    if (!response.ok || typeof payload.pidx !== "string" || !payload.pidx.trim() || payload.pidx.length > 200 || !paymentUrl || paymentUrl.protocol !== "https:" || !["test-pay.khalti.com", "pay.khalti.com"].includes(paymentUrl.hostname)) {
      markKhaltiOrderFailed(order.id);
      console.error("Khalti initiation rejected", { status: response.status, detail: payload.detail || payload.error || "invalid response" });
      return res.status(502).json({ message: "Khalti could not start checkout. Please retry." });
    }
    const saved = attachKhaltiCheckout(order.id, payload.pidx, paymentUrl.toString());
    if (!saved) {
      markKhaltiOrderFailed(order.id, true);
      return res.status(500).json({ message: "Could not safely save the Khalti checkout reference." });
    }
    return res.json({ payment_url: saved.paymentUrl, order_id: saved.id, amount: saved.amount, currency: saved.currency });
  } catch (error) {
    markKhaltiOrderFailed(order.id);
    console.error("Khalti initiation request failed", error instanceof Error ? error.message : "unknown error");
    return res.status(502).json({ message: "Khalti checkout is temporarily unavailable. Please retry." });
  }
});

router.get("/khalti/return", async (req, res) => {
  const pidx = typeof req.query.pidx === "string" ? req.query.pidx.slice(0, 200) : "";
  if (!pidx) return res.redirect(303, "/business/review?payment=invalid");
  try {
    const result = await verifyAndFulfil(pidx);
    return res.redirect(303, `/business/review?payment=${encodeURIComponent(result.result)}`);
  } catch (error) {
    console.error("Khalti callback verification failed", error instanceof Error ? error.message : "unknown error");
    return res.redirect(303, "/business/review?payment=verification_unavailable");
  }
});

router.get("/khalti/status/:orderId", requireAuth, statusLimiter, async (req, res) => {
  const userId = (req as Request & { user?: { id?: string } }).user?.id;
  const order = userId ? findKhaltiOrderForUser(req.params.orderId, userId) : undefined;
  if (!order) return res.status(404).json({ message: "Payment order not found." });
  try {
    if (order.status === "pending" && order.pidx) await verifyAndFulfil(order.pidx);
    const refreshed = userId ? findKhaltiOrderForUser(order.id, userId) : undefined;
    return res.json({ orderId: order.id, status: refreshed?.status || order.status });
  } catch {
    return res.status(502).json({ message: "Payment verification is temporarily unavailable. Your access has not been activated." });
  }
});

router.get("/entitlement", requireAuth, (req, res) => {
  const userId = (req as Request & { user?: { id?: string } }).user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const entitlement = getUserEntitlement(userId);
  return res.json({
    active: hasActiveEntitlement(userId),
    planKey: entitlement?.planKey || null,
    startsAt: entitlement?.startsAt || null,
    expiresAt: entitlement?.expiresAt || null,
  });
});

export default router;
