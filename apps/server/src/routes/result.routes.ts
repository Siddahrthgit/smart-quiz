import { Router } from "express";
import { listAttempts, getAttemptById } from "../controllers/result.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

// Results contain personal performance data and must always be authenticated.
router.get("/", requireAuth, listAttempts);
router.get("/:attemptId", requireAuth, getAttemptById);

export default router;
