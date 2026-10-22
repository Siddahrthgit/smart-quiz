import { Router, type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { attempts, quizzes, uploadedDocuments, users } from "../data/store";
import { readAnalyticsEvents } from "../analytics/analytics.middleware";

const router = Router();

function requireAnalyticsAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const secret = process.env.JWT_SECRET;
  const allowed = (process.env.ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!header?.startsWith("Bearer ") || !secret || allowed.length === 0) {
    return res.status(403).json({ message: "Analytics admin access is not configured." });
  }
  try {
    const decoded = jwt.verify(header.slice(7), secret);
    const email = typeof decoded !== "string" && typeof decoded.email === "string" ? decoded.email.toLowerCase() : "";
    if (!email || !allowed.includes(email)) return res.status(403).json({ message: "Admin access required." });
    return next();
  } catch {
    return res.status(401).json({ message: "A valid sign-in is required." });
  }
}

function dayKey(value: string) { return value.slice(0, 10); }

router.get("/", requireAnalyticsAdmin, async (_req, res) => {
  const now = Date.now();
  const events = readAnalyticsEvents(5000);
  const since7d = now - 7 * 24 * 60 * 60 * 1000;
  const since30d = now - 30 * 24 * 60 * 60 * 1000;
  const recent7 = events.filter((event) => Date.parse(event.at) >= since7d);
  const recent30 = events.filter((event) => Date.parse(event.at) >= since30d);
  const dayLabels = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(now - (13 - index) * 86400000);
    return date.toISOString().slice(0, 10);
  });
  const dayCounts = new Map(dayLabels.map((day) => [day, 0]));
  for (const event of events) {
    const day = dayKey(event.at);
    if (dayCounts.has(day)) dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
  }

  let stripeReachable = false;
  let payments: { configured: boolean; paidSessions: number; revenueMinor: number; currency: string; revenueByCurrency: Array<{ currency: string; amountMinor: number; paidSessions: number }>; recent: Array<{ created: number; amount_total: number | null; currency: string; payment_status: string | null; mode: string }> } = {
    configured: false, paidSessions: 0, revenueMinor: 0, currency: "usd", revenueByCurrency: [], recent: [],
  };
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (stripeSecret) {
    try {
      const response = await fetch("https://api.stripe.com/v1/checkout/sessions?limit=100", {
        headers: { Authorization: `Bearer ${stripeSecret}` },
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        stripeReachable = true;
        const payload = await response.json() as { data?: Array<{ created: number; amount_total: number | null; currency: string; payment_status: string | null; mode: string }> };
        const sessions = payload.data || [];
        const paid = sessions.filter((session) => session.payment_status === "paid");
        const byCurrency = new Map<string, { amountMinor: number; paidSessions: number }>();
        for (const session of paid) {
          const currency = session.currency.toLowerCase();
          const current = byCurrency.get(currency) || { amountMinor: 0, paidSessions: 0 };
          current.amountMinor += session.amount_total || 0;
          current.paidSessions += 1;
          byCurrency.set(currency, current);
        }
        payments = {
          configured: true,
          paidSessions: paid.length,
          revenueMinor: byCurrency.get(paid[0]?.currency.toLowerCase() || "usd")?.amountMinor || 0,
          currency: paid[0]?.currency || sessions[0]?.currency || "usd",
          revenueByCurrency: [...byCurrency.entries()].map(([currency, values]) => ({ currency, ...values })),
          recent: sessions.slice(0, 10).map((session) => ({
            created: session.created, amount_total: session.amount_total, currency: session.currency,
            payment_status: session.payment_status, mode: session.mode,
          })),
        };
      } else {
        console.error("Analytics Stripe lookup returned HTTP", response.status);
        payments.configured = true;
      }
    } catch (error) {
      console.error("Analytics Stripe lookup failed:", error instanceof Error ? error.message : "unknown error");
      payments.configured = true;
    }
  }

  const userIds7 = new Set(recent7.map((event) => event.userId).filter((id): id is string => Boolean(id)));
  const userIds30 = new Set(recent30.map((event) => event.userId).filter((id): id is string => Boolean(id)));
  const counts = (list: typeof events) => list.reduce<Record<string, number>>((acc, event) => {
    acc[event.category] = (acc[event.category] || 0) + 1;
    return acc;
  }, {});
  const aiEvents = recent30.filter((event) => event.category === "ai_chat" || event.category === "assistant");
  const failedEvents = recent30.filter((event) => event.status >= 400);
  const durations = recent30.map((event) => event.durationMs).sort((a, b) => a - b);
  const p95 = durations.length ? durations[Math.min(durations.length - 1, Math.ceil(durations.length * 0.95) - 1)] : 0;

  return res.set("Cache-Control", "no-store").json({
    generatedAt: new Date().toISOString(),
    users: {
      total: users.filter((user) => user.email.toLowerCase() !== "demo@example.com").length,
      new7d: users.filter((user) => user.email.toLowerCase() !== "demo@example.com" && Date.parse(user.createdAt || "") >= since7d).length,
      active7d: userIds7.size,
      active30d: userIds30.size,
    },
    ai: {
      requests7d: recent7.filter((event) => event.category === "ai_chat" || event.category === "assistant").length,
      requests30d: aiEvents.length,
      failures30d: aiEvents.filter((event) => event.status >= 400).length,
      averageLatencyMs30d: aiEvents.length ? Math.round(aiEvents.reduce((sum, event) => sum + event.durationMs, 0) / aiEvents.length) : 0,
    },
    business: {
      paidSessions: payments.paidSessions,
      revenueMinor: payments.revenueMinor,
      currency: payments.currency,
      revenueByCurrency: payments.revenueByCurrency,
      stripeConfigured: Boolean(stripeSecret),
      stripeReachable,
      recentPayments: payments.recent,
    },
    technical: {
      events7d: recent7.length,
      events30d: recent30.length,
      failedRequests30d: failedEvents.length,
      errorRate30d: recent30.length ? Math.round(failedEvents.length / recent30.length * 1000) / 10 : 0,
      p95LatencyMs30d: p95,
      eventCounts30d: counts(recent30),
      dailyRequests: dayLabels.map((day) => ({ day, count: dayCounts.get(day) || 0 })),
      lastEvents: events.slice(-20).reverse().map(({ at, category, method, status, durationMs }) => ({ at, category, method, status, durationMs })),
    },
    product: { quizzes: quizzes.filter((quiz) => quiz.id !== "quiz_1").length, attempts: attempts.length, uploadedDocuments: uploadedDocuments.length },
    privacy: "Request analytics store route category, method, status, latency, timestamp, and verified user ID when available. Request bodies, prompts, file contents, passwords, tokens, and IP addresses are not stored.",
  });
});

export default router;
