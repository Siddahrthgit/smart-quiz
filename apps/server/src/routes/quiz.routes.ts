import { Router } from "express";
import { listQuizzes, getQuizById, submitQuiz, generateQuiz } from "../controllers/quiz.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/", listQuizzes);
router.post("/generate", requireAuth, generateQuiz);
router.get("/:id", getQuizById);
router.post("/:id/submit", requireAuth, submitQuiz);

export default router;
