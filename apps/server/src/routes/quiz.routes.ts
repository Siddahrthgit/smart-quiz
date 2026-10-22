import { Router, Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import { listQuizzes, getQuizById, submitQuiz, generateQuiz } from "../controllers/quiz.controller";
import { optionalAuth, requireAuth } from "../middleware/auth.middleware";

const router = Router();

// Per-IP guard against repeated expensive Gemini quiz-generation calls.
// This uses express-rate-limit's in-memory store; use a shared store before
// running multiple server instances.
const quizGenerationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Quiz generation limit reached. Please wait before generating another quiz." },
});

// A process-local concurrency gate prevents a single instance from starting
// unbounded simultaneous Gemini generations. It fails fast instead of queuing
// unlimited work and memory. Tune only after measuring real server/provider capacity.
const MAX_CONCURRENT_QUIZ_GENERATIONS = Math.max(
  1,
  Number.parseInt(process.env.MAX_CONCURRENT_QUIZ_GENERATIONS || "8", 10) || 8,
);
let activeQuizGenerations = 0;

const quizGenerationConcurrencyGate = (_req: Request, res: Response, next: NextFunction) => {
  if (activeQuizGenerations >= MAX_CONCURRENT_QUIZ_GENERATIONS) {
    res.setHeader("Retry-After", "20");
    return res.status(503).json({
      message: "Quiz generation is busy right now. Please wait 20 seconds and try again.",
      retryAfterSeconds: 20,
    });
  }

  activeQuizGenerations += 1;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    activeQuizGenerations = Math.max(0, activeQuizGenerations - 1);
  };
  res.once("finish", release);
  res.once("close", release);
  return next();
};

const quizSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many quiz submissions. Please wait before submitting again." },
});

router.get("/", optionalAuth, listQuizzes);
router.post("/generate", requireAuth, quizGenerationRateLimiter, quizGenerationConcurrencyGate, generateQuiz);
router.get("/:id", optionalAuth, getQuizById);
router.post("/:id/submit", requireAuth, quizSubmissionLimiter, submitQuiz);

export default router;
