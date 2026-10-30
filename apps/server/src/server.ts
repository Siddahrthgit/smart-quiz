import express from "express";
import rateLimit from "express-rate-limit";
import cors from "cors";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

import authRoutes from "./routes/auth.routes";
import quizRoutes from "./routes/quiz.routes";
import resultRoutes from "./routes/result.routes";
import uploadRoutes from "./routes/upload.routes";
import chatRoutes from "./routes/chat.routes";
import sharedAssistantRoutes from "./routes/assistant.shared.routes";
import diaRoutes from "./routes/dia.routes";
import analyticsRoutes from "./routes/analytics.routes";
import competitorsRoutes from "./routes/competitors.routes";
import capabilitiesRoutes from "./routes/capabilities.routes";
import capabilityExecutionRoutes from "./routes/capability-execution.routes";
import { analyticsMiddleware } from "./analytics/analytics.middleware";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const jwtSecret = process.env.JWT_SECRET;
if (isProduction && (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32 || jwtSecret.includes("replace_with"))) {
  throw new Error("Production startup blocked: set JWT_SECRET to a unique random value of at least 32 bytes.");
}
if (!isProduction && !jwtSecret) process.env.JWT_SECRET = "dev-only-insecure-secret";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const uploadsDir = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
fs.mkdirSync(uploadsDir, { recursive: true });

if (!isProduction && process.env.CORS_ORIGIN) {
  app.use(cors({ origin: process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()) }));
}
app.use(express.json({ limit: "1mb" }));
// Record privacy-conscious request metrics without storing request bodies or IP addresses.
app.use(analyticsMiddleware);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/competitors", competitorsRoutes);
app.use("/api/capabilities", capabilityExecutionRoutes);
app.use("/api/capability-catalog", capabilitiesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/assistant", sharedAssistantRoutes);
app.use("/api/dia", diaRoutes);


const businessCheckoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many checkout attempts. Please wait a few minutes and try again." },
});

const businessOffers = {
  workflow_audit: {
    name: "IIA AI Workflow Audit",
    description: "A focused review of one business workflow, integration options, risks, and a practical next-step plan.",
    amount: 4900,
    mode: "payment" as const,
  },
  pilot_sprint: {
    name: "IIA Business Pilot Sprint",
    description: "A scoped pilot plan for one AI workflow, including success measures, human review points, and integration guidance.",
    amount: 19900,
    mode: "payment" as const,
  },
  business_support: {
    name: "IIA Business Support",
    description: "Monthly AI workflow advisory and implementation support. Scope and response times are agreed before work begins.",
    amount: 9900,
    mode: "subscription" as const,
  },
  iia_unlimited: {
    name: "IIA Unlimited Access",
    description: "Monthly access to IIA chat, multitasking, and Review & Rewrite tools. Unlimited use is subject to fair-use, safety, and provider availability safeguards; no AI service can guarantee infinite compute.",
    amount: 120000,
    mode: "subscription" as const,
    currency: "npr",
  },
};

app.post("/api/business/checkout", businessCheckoutLimiter, async (req, res) => {
  const productKey = req.body?.productKey as keyof typeof businessOffers | undefined;
  const offer = productKey ? businessOffers[productKey] : undefined;
  if (!offer) {
    return res.status(400).json({ message: "Choose a valid IIA Business plan." });
  }

  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecret) {
    return res.status(503).json({
      message: "Secure checkout is not configured yet. Contact IIA to arrange onboarding.",
      contactUrl: "https://www.instagram.com/integratediaa/",
    });
  }

  const publicUrl = (process.env.IIA_PUBLIC_URL || "https://integratedia.duckdns.org").replace(/\/+$/, "");
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(publicUrl);
    if (parsedUrl.protocol !== "https:" && parsedUrl.hostname !== "localhost") throw new Error("HTTPS required");
  } catch {
    return res.status(500).json({ message: "The checkout return URL is not configured safely." });
  }

  const form = new URLSearchParams();
  form.set("mode", offer.mode);
  const successPath = productKey === "iia_unlimited" ? "/business/review" : "/business";
  form.set("success_url", `${publicUrl}${successPath}?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${publicUrl}/business?checkout=cancelled`);
  form.set("billing_address_collection", "auto");
  form.set("allow_promotion_codes", "true");
  form.set("line_items[0][quantity]", "1");
  const currency: string = "currency" in offer && typeof offer.currency === "string" ? offer.currency : "usd";
  form.set("line_items[0][price_data][currency]", currency);
  form.set("line_items[0][price_data][unit_amount]", String(offer.amount));
  form.set("line_items[0][price_data][product_data][name]", offer.name);
  form.set("line_items[0][price_data][product_data][description]", offer.description);
  if (offer.mode === "subscription") {
    form.set("line_items[0][price_data][recurring][interval]", "month");
  }
  form.set("metadata[product_key]", String(productKey));
  form.set("metadata[service]", "iia_business");

  try {
    const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeSecret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form,
      signal: AbortSignal.timeout(12000),
    });
    const stripePayload = await stripeResponse.json() as {
      url?: string;
      error?: { message?: string };
    };
    if (!stripeResponse.ok || !stripePayload.url) {
      console.error("Stripe Checkout session creation failed:", stripePayload.error?.message || stripeResponse.status);
      return res.status(502).json({ message: "Stripe could not start checkout. Please retry or contact IIA." });
    }
    return res.json({ url: stripePayload.url });
  } catch (error) {
    console.error("Stripe Checkout request failed:", error instanceof Error ? error.message : "unknown error");
    return res.status(502).json({ message: "Secure checkout is temporarily unavailable. Please retry shortly." });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, message: "Smart Quiz API is running" });
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const error = err instanceof Error ? err : new Error("Unexpected server error");
  if (error.message === "Only PDF files are allowed" || error.name === "MulterError") {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on port ${PORT}`);
});
