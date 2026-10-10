import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { findUserByEmail, createUser } from "../data/store";

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return secret;
};

export const signup = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "Missing" });

  const existing = findUserByEmail(email);
  if (existing) return res.status(409).json({ message: "User exists" });

  const hash = await bcrypt.hash(password, 10);
  const user = createUser({ name, email, password: hash });
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, getJwtSecret(), { expiresIn: "7d" });
  return res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Missing" });

  const user = findUserByEmail(email);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, getJwtSecret(), { expiresIn: "7d" });
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
};

export const me = async (req: Request, res: Response) => {
  const user = (req as Request & { user?: unknown }).user;
  return res.json({ user: user || { id: "user_1", name: "Demo", email: "demo@example.com" } });
};
