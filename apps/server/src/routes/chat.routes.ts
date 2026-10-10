import { Router } from "express";
import rateLimit from "express-rate-limit";
import { chatWithIIA } from "../controllers/chat.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "IIA chat request limit reached. Please wait before trying again." },
});

router.post("/", requireAuth, chatLimiter, chatWithIIA);

export default router;
