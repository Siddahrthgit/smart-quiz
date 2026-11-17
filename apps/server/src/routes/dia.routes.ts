import { Router } from "express";
import rateLimit from "express-rate-limit";
import { executeCapability } from "../capabilities/executor";
import { GeminiProviderError } from "../services/gemini.service";

const router = Router();
const diaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Dia is receiving too many requests. Please wait a few minutes and try again." },
});

router.post("/", diaLimiter, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ message: "Please enter a question for Dia." });
  if (message.length > 8000) return res.status(413).json({ message: "Please keep each message under 8,000 characters." });

  try {
    return res.json(await executeCapability("IIA-0001", { message }));
  } catch (error) {
    if (error instanceof GeminiProviderError) {
      const status = error.status === 429 ? 429 : error.status === 401 || error.status === 403 ? 503 : error.status || 502;
      return res.status(status).json({ message: error.message });
    }
    console.error("Dia request failed", error instanceof Error ? error.message : "unknown error");
    return res.status(502).json({ message: "Dia could not complete this request. Please try again shortly." });
  }
});

export default router;
