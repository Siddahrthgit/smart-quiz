import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export function requireShopAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const secret = process.env.JWT_SECRET;
  const allowed = (process.env.ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (!header?.startsWith("Bearer ") || !secret || !allowed.length) {
    return res.status(403).json({ message: "Shop administration is not configured." });
  }
  try {
    const decoded = jwt.verify(header.slice(7), secret);
    const email = typeof decoded !== "string" && typeof decoded.email === "string" ? decoded.email.toLowerCase() : "";
    if (!email || !allowed.includes(email)) return res.status(403).json({ message: "Shop admin access required." });
    return next();
  } catch {
    return res.status(401).json({ message: "A valid admin sign-in is required." });
  }
}
