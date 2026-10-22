import type { NextFunction, Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import jwt from "jsonwebtoken";

export type AnalyticsEvent = {
  at: string;
  category: string;
  method: string;
  status: number;
  durationMs: number;
  userId?: string;
};

const analyticsFile = () => path.resolve(
  process.env.ANALYTICS_FILE || path.join(process.cwd(), "data", "analytics-events.jsonl"),
);

function identifyUser(req: Request): string | undefined {
  const header = req.headers.authorization;
  const secret = process.env.JWT_SECRET;
  if (!header?.startsWith("Bearer ") || !secret) return undefined;
  try {
    const decoded = jwt.verify(header.slice(7), secret);
    return typeof decoded !== "string" && typeof decoded.id === "string" ? decoded.id : undefined;
  } catch {
    return undefined;
  }
}

function categoryFor(pathname: string): string | null {
  if (pathname.startsWith("/api/analytics")) return null;
  if (pathname === "/api/health") return "health";
  if (pathname.startsWith("/api/auth/signup")) return "signup";
  if (pathname.startsWith("/api/auth/login")) return "login";
  if (pathname.startsWith("/api/chat")) return "ai_chat";
  if (pathname.startsWith("/api/uploads")) return "document_upload";
  if (pathname.startsWith("/api/quiz")) return "quiz";
  if (pathname.startsWith("/api/results")) return "results";
  if (pathname.startsWith("/api/business/checkout")) return "checkout";
  if (pathname.startsWith("/api/assistant")) return "assistant";
  return pathname.startsWith("/api/") ? "api_other" : null;
}

export function readAnalyticsEvents(limit = 5000): AnalyticsEvent[] {
  try {
    const file = analyticsFile();
    if (!fs.existsSync(file)) return [];
    const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean);
    return lines.slice(-Math.max(1, Math.min(limit, 20000))).flatMap((line) => {
      try {
        const item = JSON.parse(line) as AnalyticsEvent;
        return item && typeof item.at === "string" && typeof item.category === "string" ? [item] : [];
      } catch {
        return [];
      }
    });
  } catch (error) {
    console.error("Analytics event read failed:", error instanceof Error ? error.message : "unknown error");
    return [];
  }
}

export function analyticsMiddleware(req: Request, res: Response, next: NextFunction) {
  const category = categoryFor(req.path);
  if (!category) return next();
  const startedAt = Date.now();
  const userId = identifyUser(req);
  res.once("finish", () => {
    const event: AnalyticsEvent = {
      at: new Date().toISOString(),
      category,
      method: req.method,
      status: res.statusCode,
      durationMs: Math.max(0, Date.now() - startedAt),
      ...(userId ? { userId } : {}),
    };
    try {
      const file = analyticsFile();
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.appendFileSync(file, JSON.stringify(event) + "\n", { mode: 0o600 });
    } catch (error) {
      // Observability must never make a working customer request fail.
      console.error("Analytics event write failed:", error instanceof Error ? error.message : "unknown error");
    }
  });
  next();
}
