import { Request, Response } from "express";
import { attempts } from "../data/store";

type AuthenticatedRequest = Request & { user?: { id?: string } };

// Exam results are private user data. Never return another user's attempts.
export const listAttempts = async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });
  return res.json(attempts.filter((attempt) => attempt.userId === userId));
};

export const getAttemptById = async (req: Request, res: Response) => {
  const userId = (req as AuthenticatedRequest).user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  const attempt = attempts.find((item) => item.id === req.params.attemptId && item.userId === userId);
  if (!attempt) {
    // Use the same response for missing and foreign attempts to avoid leaking IDs.
    return res.status(404).json({ message: "Attempt not found" });
  }

  return res.json(attempt);
};
