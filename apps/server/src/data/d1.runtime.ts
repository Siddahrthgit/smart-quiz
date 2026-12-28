/**
 * Cloudflare D1 repository primitives for the identity and learning domains.
 *
 * This module is intentionally isolated from the legacy synchronous SQLite
 * runtime. Callers must await every operation and provide IDs/timestamps from
 * their request/runtime boundary. It is not wired into Express routes yet.
 */

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean; meta?: unknown }>;
  run<T = unknown>(): Promise<{ success: boolean; meta?: T }>;
}

export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<Array<{ success: boolean; meta?: T }>>;
}

export type D1User = {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string | null;
};

export type D1Quiz = {
  id: string;
  title: string;
  description: string;
  questions: unknown[];
  ownerUserId: string | null;
  sourceDocumentId: string | null;
  createdAt: string | null;
};

export type D1Attempt = {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  createdAt: string;
};

type UserRow = {
  id: string; name: string; email: string; password: string; createdAt: string | null;
};
type QuizRow = {
  id: string; title: string; description: string; questionsJson: string;
  ownerUserId: string | null; sourceDocumentId: string | null; createdAt: string | null;
};
type AttemptRow = {
  id: string; userId: string; quizId: string; score: number; totalQuestions: number;
  percentage: number; passed: number; createdAt: string;
};

function mapQuiz(row: QuizRow): D1Quiz {
  let questions: unknown[];
  try {
    const parsed: unknown = JSON.parse(row.questionsJson);
    if (!Array.isArray(parsed)) throw new Error("not an array");
    questions = parsed;
  } catch {
    throw new Error("D1 quiz questions contain invalid JSON.");
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    questions,
    ownerUserId: row.ownerUserId,
    sourceDocumentId: row.sourceDocumentId,
    createdAt: row.createdAt,
  };
}

export async function findD1UserByEmail(db: D1Database, email: string): Promise<D1User | undefined> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return undefined;
  const row = await db.prepare(
    "SELECT id,name,email,password,created_at AS createdAt FROM users WHERE email=? COLLATE NOCASE LIMIT 1",
  ).bind(normalized).first<UserRow>();
  return row ?? undefined;
}

/** Creates the user and their personal owner workspace as one D1 batch. */
export async function createD1User(db: D1Database, input: {
  id: string; name: string; email: string; passwordHash: string; createdAt: string; membershipId: string;
}): Promise<D1User> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!input.id || !name || !email || !input.passwordHash || !input.membershipId) {
    throw new Error("User identity fields are required.");
  }
  await db.batch([
    db.prepare("INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)")
      .bind(input.id, name, email, input.passwordHash, input.createdAt),
    db.prepare("INSERT INTO workspaces (id,created_at) VALUES (?,?)")
      .bind(input.id, input.createdAt),
    db.prepare("INSERT INTO workspace_memberships (id,user_id,workspace_id,role,created_at) VALUES (?,?,?,?,?)")
      .bind(input.membershipId, input.id, input.id, "owner", input.createdAt),
  ]);
  return {
    id: input.id, name, email, password: input.passwordHash, createdAt: input.createdAt,
  };
}

export async function getD1QuizForUser(db: D1Database, quizId: string, userId: string): Promise<D1Quiz | undefined> {
  const row = await db.prepare(
    `SELECT q.id,q.title,q.description,q.questions_json AS questionsJson,
            q.owner_user_id AS ownerUserId,q.source_document_id AS sourceDocumentId,
            q.created_at AS createdAt
       FROM quizzes q
      WHERE q.id=? AND (q.owner_user_id=? OR q.owner_user_id IS NULL)
      LIMIT 1`,
  ).bind(quizId, userId).first<QuizRow>();
  return row ? mapQuiz(row) : undefined;
}

export async function listD1QuizzesForUser(db: D1Database, userId: string): Promise<D1Quiz[]> {
  const result = await db.prepare(
    `SELECT id,title,description,questions_json AS questionsJson,
            owner_user_id AS ownerUserId,source_document_id AS sourceDocumentId,
            created_at AS createdAt
       FROM quizzes
      WHERE owner_user_id=? OR owner_user_id IS NULL
      ORDER BY created_at DESC`,
  ).bind(userId).all<QuizRow>();
  return result.results.map(mapQuiz);
}

export async function createD1QuizForUser(db: D1Database, input: {
  id: string; userId: string; title: string; description: string; questions: unknown[];
  sourceDocumentId?: string; createdAt: string;
}): Promise<D1Quiz> {
  if (!input.id || !input.userId || !input.title.trim()) throw new Error("Quiz identity and title are required.");
  await db.prepare(
    "INSERT INTO quizzes (id,title,description,questions_json,owner_user_id,source_document_id,created_at) VALUES (?,?,?,?,?,?,?)",
  ).bind(
    input.id, input.title.trim(), input.description, JSON.stringify(input.questions),
    input.userId, input.sourceDocumentId || null, input.createdAt,
  ).run();
  return {
    id: input.id, title: input.title.trim(), description: input.description,
    questions: input.questions, ownerUserId: input.userId,
    sourceDocumentId: input.sourceDocumentId || null, createdAt: input.createdAt,
  };
}

export async function createD1AttemptForUser(db: D1Database, input: D1Attempt): Promise<D1Attempt> {
  if (!input.id || !input.userId || !input.quizId || input.totalQuestions < 0) {
    throw new Error("Attempt identity and valid question count are required.");
  }
  // Do not let a caller submit an attempt against another user's private quiz.
  // Public sample quizzes (owner_user_id IS NULL) remain available.
  const accessibleQuiz = await db.prepare(
    "SELECT id FROM quizzes WHERE id=? AND (owner_user_id=? OR owner_user_id IS NULL) LIMIT 1",
  ).bind(input.quizId, input.userId).first<{ id: string }>();
  if (!accessibleQuiz) throw new Error("Quiz not found or access denied.");
  await db.prepare(
    "INSERT INTO attempts (id,user_id,quiz_id,score,total_questions,percentage,passed,created_at) VALUES (?,?,?,?,?,?,?,?)",
  ).bind(
    input.id, input.userId, input.quizId, input.score, input.totalQuestions,
    input.percentage, input.passed ? 1 : 0, input.createdAt,
  ).run();
  return input;
}
