import { Router, Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import { timingSafeEqual } from "node:crypto";
import { chatWithIIA } from "../controllers/chat.controller";

const router = Router();
const sharedAssistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "The shared assistant request limit was reached. Please try again later." },
});

function requireSharedKey(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.IIA_SHARED_ASSISTANT_KEY;
  const supplied = req.header("x-iia-shared-key") || "";
  if (!expected || expected.includes("replace_with") || Buffer.byteLength(expected, "utf8") < 32) {
    return res.status(503).json({ message: "The shared assistant endpoint is not configured on IIA." });
  }
  const expectedBytes = Buffer.from(expected, "utf8");
  const suppliedBytes = Buffer.from(supplied, "utf8");
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    return res.status(401).json({ message: "Invalid shared assistant credentials." });
  }
  (req as Request & { sharedService?: boolean }).sharedService = true;
  return next();
}

// Server-to-server endpoint for trusted companion websites. Never expose the
// shared key in browser code; companion backends must call this route.
router.post("/ask", sharedAssistantLimiter, requireSharedKey, chatWithIIA);

export default router;
