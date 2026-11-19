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
import spreadsheetsRoutes from "./routes/spreadsheets.routes";
import paymentsRoutes from "./routes/payments.routes";
import projectsRoutes from "./routes/projects.routes";
import { startIiaWorker } from "./jobs/iia.worker";
import { sqliteEnabled } from "./data/sqlite.runtime";
import { analyticsMiddleware } from "./analytics/analytics.middleware";
import { requireAuth } from "./middleware/auth.middleware";
import { IIA_PRO_AMOUNT } from "./data/payments.store";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const jwtSecret = process.env.JWT_SECRET;
if (isProduction && (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32 || jwtSecret.includes("replace_with"))) {
  throw new Error("Production startup blocked: set JWT_SECRET to a unique random value of at least 32 bytes.");
}
if (!isProduction && !jwtSecret) process.env.JWT_SECRET = "dev-only-insecure-secret";
if (isProduction && !sqliteEnabled()) {
  throw new Error("Production startup blocked: set IIA_DATA_BACKEND=sqlite. JSON persistence is retained only for compatibility/development.");
}
if (isProduction && sqliteEnabled()) {
  const sqliteFile = path.resolve(process.env.SQLITE_DATA_FILE || path.join(
    path.dirname(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.json")),
    "iia.sqlite",
  ));
  if (!fs.existsSync(sqliteFile)) {
    throw new Error(`Production startup blocked: SQLite database is missing at ${sqliteFile}. Run the controlled migration before starting the application.`);
  }
}

const app = express();

// Baseline response hardening. The web app and API are same-origin; cross-origin
// access is enabled only for explicitly configured origins.
app.disable("x-powered-by");
const configuredProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? (isProduction ? "1" : "0"));
if (!Number.isInteger(configuredProxyHops) || configuredProxyHops < 0 || configuredProxyHops > 3) {
  throw new Error("TRUST_PROXY_HOPS must be an integer from 0 to 3.");
}
app.set("trust proxy", configuredProxyHops);

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  res.setHeader("Cache-Control", "no-store");
  if (isProduction) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
if (allowedOrigins.length > 0) {
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: false,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    maxAge: 600,
  }));
}
const PORT = Number(process.env.PORT || 5000);
const uploadsDir = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads"));
fs.mkdirSync(uploadsDir, { recursive: true });

app.use(express.json({ limit: "1mb" }));
// Record privacy-conscious request metrics without storing request bodies or IP addresses.
app.use(analyticsMiddleware);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/competitors", competitorsRoutes);
app.use("/api/capabilities", capabilitiesRoutes);
app.use("/api/capabilities", capabilityExecutionRoutes);
app.use("/api/spreadsheets", spreadsheetsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/projects", projectsRoutes);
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
    name: "IIA Pro",
    description: "Monthly access to IIA chat, multitasking, and Review & Rewrite tools. Unlimited use is subject to fair-use, safety, and provider availability safeguards; no AI service can guarantee infinite compute.",
    amount: IIA_PRO_AMOUNT,
    mode: "subscription" as const,
    currency: "npr",
  },
};

app.post("/api/business/checkout", requireAuth, businessCheckoutLimiter, async (req, res) => {
  const userId = (req as express.Request & { user?: { id?: string } }).user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  const productKey = req.body?.productKey as keyof typeof businessOffers | undefined;
  const offer = productKey ? businessOffers[productKey] : undefined;
  if (!offer) {
    return res.status(400).json({ message: "Choose a valid IIA Business plan." });
  }

  // Do not accept recurring Pro payments until Stripe webhook verification
  // and entitlement fulfilment are implemented. Khalti currently provides
  // the supported verified 30-day Pro payment path.
  if (productKey === "iia_unlimited") {
    return res.status(503).json({
      message: "Stripe IIA Pro checkout is disabled until verified subscription fulfilment is implemented. Use Khalti for supported 30-day Pro access.",
    });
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
  const successPath = "/business";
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
  // Bind the checkout to the authenticated account. A browser-supplied user ID
  // is never trusted; fulfillment must still wait for a verified webhook.
  form.set("client_reference_id", userId);
  form.set("metadata[user_id]", userId);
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

const httpServer = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on port ${PORT}`);
});
httpServer.requestTimeout = 30_000;
httpServer.headersTimeout = 35_000;
httpServer.keepAliveTimeout = 5_000;
startIiaWorker();
