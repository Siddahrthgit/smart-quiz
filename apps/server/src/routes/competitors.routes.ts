import { Router, type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import fs from "node:fs/promises";
import path from "node:path";

const router = Router();

function requireCompetitorAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const secret = process.env.JWT_SECRET;
  const allowed = (process.env.ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!header?.startsWith("Bearer ") || !secret || allowed.length === 0) {
    return res.status(403).json({ message: "Competitor dashboard access is not configured for an admin account." });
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

router.get("/", requireCompetitorAdmin, async (_req, res) => {
  try {
    const filePath = path.resolve(process.cwd(), "apps/server/src/data/competitor-database.csv");
    const csv = await fs.readFile(filePath, "utf8");
    return res.set({ "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" }).send(csv);
  } catch (error) {
    console.error("Competitor database could not be read:", error instanceof Error ? error.message : "unknown error");
    return res.status(503).json({ message: "Competitor dataset is unavailable on this deployment." });
  }
});

export default router;
