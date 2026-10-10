export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctOptionIndex: number;
};

export type Quiz = {
  id: string;
  title: string;
  description: string;
  questions: Question[];
};

export type Attempt = {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  createdAt: string;
};

export type UploadedDocument = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedAt: string;
};

export const users: User[] = [
  {
    id: "user_1",
    name: "Demo User",
    email: "demo@example.com",
    password: "$2a$10$7J6s1XVH2d9QhJXlYh07vO3QcNfQ5l9zPkCz7H0CDJk4GJ0mdOgLe",
  },
];

export const quizzes: Quiz[] = [
  {
    id: "quiz_1",
    title: "Frontend Fundamentals",
    description: "Sample quiz",
    questions: [
      {
        id: "q1",
        text: "What does JWT stand for?",
        options: [
          "Java Web Token",
          "JSON Web Token",
          "JavaScript Web Text",
        ],
        correctOptionIndex: 1,
      },
    ],
  },
];

export const attempts: Attempt[] = [];
export const uploadedDocuments: UploadedDocument[] = [];

export function findUserByEmail(email: string) {
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

export function createUser(data: { name: string; email: string; password: string }) {
  const user: User = {
    id: `user_${Date.now()}`,
    name: data.name,
    email: data.email,
    password: data.password,
  };

  users.push(user);
  return user;
}

export function getQuizById(id: string) {
  return quizzes.find((quiz) => quiz.id === id);
}

export function createAttempt(data: {
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
}) {
  const attempt: Attempt = {
    id: `attempt_${Date.now()}`,
    userId: data.userId,
    quizId: data.quizId,
    score: data.score,
    totalQuestions: data.totalQuestions,
    percentage: data.percentage,
    passed: data.passed,
    createdAt: new Date().toISOString(),
  };

  attempts.push(attempt);
  return attempt;
}

export function createUploadedDocument(data: {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}) {
  const document: UploadedDocument = {
    id: `doc_${Date.now()}`,
    filename: data.filename,
    originalName: data.originalName,
    mimeType: data.mimeType,
    size: data.size,
    url: data.url,
    uploadedAt: new Date().toISOString(),
  };

  uploadedDocuments.push(document);
  return document;
}

export function getUploadedDocumentById(id: string) {
  return uploadedDocuments.find((document) => document.id === id);
}
