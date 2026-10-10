import { Request, Response } from "express";
import { quizzes, getQuizById as findQuizById, createAttempt } from "../data/store";

export const listQuizzes = async (_req: Request, res: Response) => {
  return res.json(quizzes);
};

export const getQuizById = async (req: Request, res: Response) => {
  const quiz = findQuizById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  return res.json(quiz);
};

export const submitQuiz = async (req: Request, res: Response) => {
  const user = (req as Request & { user?: { id?: string } }).user;
  const { answers } = req.body;
  const quiz = findQuizById(req.params.id);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });
  if (!Array.isArray(answers)) return res.status(400).json({ message: "Answers array required" });

  let score = 0;
  quiz.questions.forEach((q, idx) => { if (Number(answers[idx]) === q.correctOptionIndex) score += 1; });
  const totalQuestions = quiz.questions.length;
  const percentage = totalQuestions === 0 ? 0 : Math.round((score / totalQuestions) * 100);
  const passed = percentage >= 60;

  const attempt = createAttempt({ userId: user?.id || "user_1", quizId: quiz.id, score, totalQuestions, percentage, passed });
  return res.status(201).json({ attemptId: attempt.id, quizId: quiz.id, score, totalQuestions, percentage, passed });
};
