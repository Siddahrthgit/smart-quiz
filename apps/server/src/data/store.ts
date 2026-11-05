import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

export type User = { id: string; name: string; email: string; password: string; createdAt?: string };
export type Question = { id: string; text: string; options: string[]; correctOptionIndex: number; explanation?: string };
export type Quiz = { id: string; title: string; description: string; questions: Question[]; ownerUserId?: string; sourceDocumentId?: string; createdAt?: string };
export type Attempt = {
  id: string; userId: string; quizId: string; score: number; totalQuestions: number;
  percentage: number; passed: boolean; createdAt: string;
};
export type DocumentPage = { page: number; text: string };
export type UploadedDocument = {
  id: string; filename: string; originalName: string; mimeType: string; size: number;
  url: string; uploadedAt: string; extractedText?: string; pages?: DocumentPage[]; ownerUserId?: string;
};
export type SpreadsheetCell = string;
export type SpreadsheetSheet = { id: string; name: string; rows: SpreadsheetCell[][] };
export type SpreadsheetVersion = { id: string; createdAt: string; name: string; sheets: SpreadsheetSheet[]; note?: string };
export type SpreadsheetDocument = {
  id: string;
  name: string;
  ownerUserId: string;
  workspaceId: string;
  sheets: SpreadsheetSheet[];
  version: number;
  createdAt: string;
  updatedAt: string;
  deleted: boolean;
  versions: SpreadsheetVersion[];
};
export type WorkspaceRole = "owner" | "editor" | "viewer";
export type WorkspaceMembership = { id: string; userId: string; workspaceId: string; role: WorkspaceRole; createdAt: string };
export type InventoryItem = {
  id: string;
  workspaceId: string;
  sku: string;
  name: string;
  description: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  cost: number;
  price: number;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
};

export type IiaProject = { id: string; ownerUserId: string; workspaceId: string; space: "business" | "learn" | "workplace"; name: string; description: string; createdAt: string; updatedAt: string; archived: boolean };
export type DiaMessage = { id: string; role: "user" | "assistant"; content: string; sources?: { url: string; title: string }[]; createdAt: string };
export type DiaConversation = { id: string; ownerUserId: string; workspaceId: string; projectId?: string; space: "general" | "business" | "learn" | "workplace"; title: string; messages: DiaMessage[]; createdAt: string; updatedAt: string };

type StoreSnapshot = {
  users: User[];
  quizzes: Quiz[];
  attempts: Attempt[];
  uploadedDocuments: UploadedDocument[];
  spreadsheets: SpreadsheetDocument[];
  workspaceMemberships: WorkspaceMembership[];
  projects: IiaProject[];
  diaConversations: DiaConversation[];
  inventoryItems: InventoryItem[];
};

const seed: StoreSnapshot = {
  // Fresh installations must not receive a shared demo account.
  // Users are created through the validated signup flow.
  users: [],
  quizzes: [{
    id: "quiz_1", title: "Frontend Fundamentals", description: "Sample quiz",
    questions: [{ id: "q1", text: "What does JWT stand for?", options: ["Java Web Token", "JSON Web Token", "JavaScript Web Text"], correctOptionIndex: 1 }],
  }],
  attempts: [],
  uploadedDocuments: [],
  spreadsheets: [],
  workspaceMemberships: [],
  projects: [],
  diaConversations: [],
  inventoryItems: [],
};

const dataFile = path.resolve(process.env.DATA_FILE || path.join(process.cwd(), "data", "store.sqlite"));

let database: DatabaseSync | undefined;

function openDatabase() {
  if (database) return database;
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  database = new DatabaseSync(dataFile);
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS store_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      snapshot TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  return database;
}

function legacyDataFile() {
  return dataFile.endsWith(".sqlite") ? dataFile.replace(/\\.sqlite$/i, ".json") : `${dataFile}.json`;
}

function persist(snapshot: StoreSnapshot) {
  const db = openDatabase();
  const payload = JSON.stringify(snapshot);
  const updatedAt = new Date().toISOString();
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      "INSERT INTO store_state (id, snapshot, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET snapshot = excluded.snapshot, updated_at = excluded.updated_at",
    ).run(payload, updatedAt);
    db.exec("COMMIT");
  } catch (error) {
    try { db.exec("ROLLBACK"); } catch {}
    throw error;
  }
}

function readDatabaseSnapshot(): StoreSnapshot | undefined {
  const row = openDatabase().prepare("SELECT snapshot FROM store_state WHERE id = 1").get() as { snapshot?: string } | undefined;
  if (!row?.snapshot) return undefined;
  return JSON.parse(row.snapshot) as StoreSnapshot;
}

function loadLegacySnapshot(): StoreSnapshot | undefined {
  const legacyFile = legacyDataFile();
  if (!fs.existsSync(legacyFile)) return undefined;
  const parsed = JSON.parse(fs.readFileSync(legacyFile, "utf8")) as Partial<StoreSnapshot>;
  if (!Array.isArray(parsed.users) || !Array.isArray(parsed.quizzes) ||
      !Array.isArray(parsed.attempts) || !Array.isArray(parsed.uploadedDocuments)) {
    throw new Error("Legacy persisted store has an invalid shape");
  }
  return {
    users: parsed.users ?? [],
    quizzes: parsed.quizzes ?? [],
    attempts: parsed.attempts ?? [],
    uploadedDocuments: parsed.uploadedDocuments ?? [],
    spreadsheets: Array.isArray(parsed.spreadsheets) ? parsed.spreadsheets : [],
    workspaceMemberships: Array.isArray(parsed.workspaceMemberships) ? parsed.workspaceMemberships : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    diaConversations: Array.isArray(parsed.diaConversations) ? parsed.diaConversations : [],
    inventoryItems: Array.isArray(parsed.inventoryItems) ? parsed.inventoryItems : [],
  };
}

function loadSnapshot(): StoreSnapshot {
  const existing = readDatabaseSnapshot();
  if (existing) {
    if (!existing.quizzes.some((quiz) => quiz.id === "quiz_1")) {
      existing.quizzes.unshift(structuredClone(seed.quizzes[0]));
      persist(existing);
    }
    return existing;
  }

  const legacy = loadLegacySnapshot();
  if (legacy) {
    persist(legacy);
    return structuredClone(legacy);
  }

  persist(seed);
  return structuredClone(seed);
}

const initial = loadSnapshot();
export const users: User[] = initial.users;
export const quizzes: Quiz[] = initial.quizzes;
export const attempts: Attempt[] = initial.attempts;
export const uploadedDocuments: UploadedDocument[] = initial.uploadedDocuments;
export const spreadsheets: SpreadsheetDocument[] = initial.spreadsheets;
export const workspaceMemberships: WorkspaceMembership[] = initial.workspaceMemberships;
export const projects: IiaProject[] = initial.projects;
export const diaConversations: DiaConversation[] = initial.diaConversations;
export const inventoryItems: InventoryItem[] = initial.inventoryItems;
function saveStore() { persist({ users, quizzes, attempts, uploadedDocuments, spreadsheets, workspaceMemberships, projects, diaConversations, inventoryItems }); }


export function findUserById(id: string) { return users.find((user) => user.id === id); }
export function updateUserName(id: string, name: string) {
  const user = findUserById(id); if (!user) return undefined;
  const normalized = name.trim();
  if (!normalized || normalized.length > 100) return undefined;
  user.name = normalized; saveStore(); return user;
}

export function findUserByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  return users.find((user) => user.email.toLowerCase() === normalizedEmail);
}

export function createUser(data: { name: string; email: string; password: string }) {
  const user: User = { id: randomUUID(), name: data.name.trim(), email: data.email.trim().toLowerCase(), password: data.password, createdAt: new Date().toISOString() };
  users.push(user);
  ensureWorkspaceMembership(user.id, user.id, "owner");
  saveStore();
  return user;
}

export function ensureWorkspaceMembership(userId: string, workspaceId: string, role: WorkspaceRole = "viewer") {
  if (!userId || !workspaceId) return false;
  const alreadyMember = workspaceMemberships.some((membership) => membership.userId === userId && membership.workspaceId === workspaceId);
  if (!alreadyMember) {
    workspaceMemberships.push({ id: randomUUID(), userId, workspaceId, role, createdAt: new Date().toISOString() });
    saveStore();
  }
  return true;
}

export function userHasWorkspaceAccess(userId: string, workspaceId: string) {
  return workspaceMemberships.some((membership) => membership.userId === userId && membership.workspaceId === workspaceId);
}

export function getWorkspaceMembership(userId: string, workspaceId: string) {
  return workspaceMemberships.find((membership) => membership.userId === userId && membership.workspaceId === workspaceId);
}
export function userCanManageWorkspace(userId: string, workspaceId: string) {
  return getWorkspaceMembership(userId, workspaceId)?.role === "owner";
}
export function userCanWriteWorkspace(userId: string, workspaceId: string) {
  const role = getWorkspaceMembership(userId, workspaceId)?.role;
  return role === "owner" || role === "editor";
}
export function listWorkspacesForUser(userId: string) {
  return workspaceMemberships
    .filter((membership) => membership.userId === userId)
    .map((membership) => {
      const owner = findUserById(membership.workspaceId);
      return owner ? {
        id: membership.workspaceId,
        name: owner.name ? `${owner.name}'s workspace` : "IIA workspace",
        ownerUserId: owner.id,
        ownerName: owner.name,
        role: membership.role,
        joinedAt: membership.createdAt,
      } : undefined;
    })
    .filter((workspace): workspace is NonNullable<typeof workspace> => Boolean(workspace));
}

export function listWorkspaceMembers(workspaceId: string) {
  return workspaceMemberships
    .filter((membership) => membership.workspaceId === workspaceId)
    .map((membership) => {
      const user = findUserById(membership.userId);
      return user ? { id: membership.id, userId: user.id, name: user.name, email: user.email, role: membership.role, createdAt: membership.createdAt } : undefined;
    })
    .filter((member): member is NonNullable<typeof member> => Boolean(member));
}
export function addWorkspaceMember(actorUserId: string, workspaceId: string, email: string, role: "editor" | "viewer") {
  if (!userCanManageWorkspace(actorUserId, workspaceId)) return { error: "forbidden" as const };
  const user = findUserByEmail(email);
  if (!user) return { error: "user_not_found" as const };
  if (user.id === workspaceId) return { error: "owner_already_member" as const };
  if (getWorkspaceMembership(user.id, workspaceId)) return { error: "already_member" as const };
  const membership: WorkspaceMembership = { id: randomUUID(), userId: user.id, workspaceId, role, createdAt: new Date().toISOString() };
  workspaceMemberships.push(membership);
  saveStore();
  return { membership: { id: membership.id, userId: user.id, name: user.name, email: user.email, role: membership.role, createdAt: membership.createdAt } };
}
export function removeWorkspaceMember(actorUserId: string, workspaceId: string, targetUserId: string) {
  if (!userCanManageWorkspace(actorUserId, workspaceId)) return "forbidden" as const;
  const membership = getWorkspaceMembership(targetUserId, workspaceId);
  if (!membership) return "not_found" as const;
  if (membership.role === "owner" || targetUserId === workspaceId) return "owner_protected" as const;
  const index = workspaceMemberships.findIndex((item) => item.id === membership.id);
  workspaceMemberships.splice(index, 1);
  saveStore();
  return "removed" as const;
}

export function listSpreadsheetsForUser(userId: string, workspaceId?: string) {
  return spreadsheets
    .filter((spreadsheet) => userHasWorkspaceAccess(userId, spreadsheet.workspaceId) && !spreadsheet.deleted && (!workspaceId || spreadsheet.workspaceId === workspaceId))
    .sort((left, right) => Date.parse(right.updatedAt).valueOf() - Date.parse(left.updatedAt).valueOf());
}

export function getSpreadsheetByIdForUser(id: string, userId: string) {
  return spreadsheets.find((spreadsheet) => spreadsheet.id === id && userHasWorkspaceAccess(userId, spreadsheet.workspaceId) && !spreadsheet.deleted);
}

export function createSpreadsheet(data: { name: string; ownerUserId: string; workspaceId: string; sheets: SpreadsheetSheet[] }) {
  const workspaceId = data.workspaceId || data.ownerUserId;
  if (!userCanWriteWorkspace(data.ownerUserId, workspaceId)) {
    throw new Error("User does not have access or write permission for the requested workspace");
  }
  const now = new Date().toISOString();
  const normalizedSheets = (data.sheets ?? []).map((sheet) => ({
    id: sheet.id || randomUUID(),
    name: sheet.name || "Sheet1",
    rows: sheet.rows.map((row) => [...row]),
  }));

  const spreadsheet: SpreadsheetDocument = {
    id: randomUUID(),
    name: data.name.trim() || "Untitled spreadsheet",
    ownerUserId: data.ownerUserId,
    workspaceId,
    sheets: normalizedSheets,
    version: 1,
    createdAt: now,
    updatedAt: now,
    deleted: false,
    versions: [{
      id: randomUUID(),
      createdAt: now,
      name: data.name.trim() || "Untitled spreadsheet",
      sheets: structuredClone(normalizedSheets),
      note: "Initial version",
    }],
  };

  spreadsheets.unshift(spreadsheet);
  saveStore();
  return spreadsheet;
}

export function updateSpreadsheetRecord(id: string, userId: string, data: { name?: string; workspaceId?: string; sheets?: SpreadsheetSheet[] }) {
  const spreadsheet = getSpreadsheetByIdForUser(id, userId);
  if (!spreadsheet || !userCanWriteWorkspace(userId, spreadsheet.workspaceId)) return undefined;

  if (data.workspaceId && !userCanWriteWorkspace(userId, data.workspaceId)) return undefined;
  const workspaceId = data.workspaceId || spreadsheet.workspaceId;
  const nextName = data.name ? data.name.trim() || spreadsheet.name : spreadsheet.name;
  const nextSheets = data.sheets ? data.sheets.map((sheet) => ({
    id: sheet.id || randomUUID(),
    name: sheet.name || "Sheet1",
    rows: sheet.rows.map((row) => [...row]),
  })) : spreadsheet.sheets;

  spreadsheet.name = nextName;
  spreadsheet.workspaceId = workspaceId;
  spreadsheet.sheets = nextSheets;
  spreadsheet.updatedAt = new Date().toISOString();
  spreadsheet.version += 1;
  spreadsheet.versions.push({
    id: randomUUID(),
    createdAt: spreadsheet.updatedAt,
    name: nextName,
    sheets: structuredClone(nextSheets),
    note: "Saved update",
  });

  saveStore();
  return spreadsheet;
}

export function duplicateSpreadsheet(id: string, userId: string) {
  const source = getSpreadsheetByIdForUser(id, userId);
  if (!source || !userCanWriteWorkspace(userId, source.workspaceId)) return undefined;

  const now = new Date().toISOString();
  const copy: SpreadsheetDocument = {
    ...structuredClone(source),
    ownerUserId: userId,
    id: randomUUID(),
    name: `${source.name} Copy`,
    createdAt: now,
    updatedAt: now,
    version: 1,
    deleted: false,
    versions: [{
      id: randomUUID(),
      createdAt: now,
      name: `${source.name} Copy`,
      sheets: structuredClone(source.sheets),
      note: "Duplicated from original",
    }],
  };

  spreadsheets.unshift(copy);
  saveStore();
  return copy;
}

export function renameSpreadsheet(id: string, userId: string, name: string) {
  const spreadsheet = getSpreadsheetByIdForUser(id, userId);
  if (!spreadsheet || !userCanWriteWorkspace(userId, spreadsheet.workspaceId)) return undefined;

  spreadsheet.name = name.trim() || spreadsheet.name;
  spreadsheet.updatedAt = new Date().toISOString();
  saveStore();
  return spreadsheet;
}

export function deleteSpreadsheet(id: string, userId: string) {
  const spreadsheet = getSpreadsheetByIdForUser(id, userId);
  if (!spreadsheet || !userCanManageWorkspace(userId, spreadsheet.workspaceId)) return false;

  spreadsheet.deleted = true;
  spreadsheet.updatedAt = new Date().toISOString();
  saveStore();
  return true;
}

export function getSpreadsheetVersions(id: string, userId: string) {
  const spreadsheet = getSpreadsheetByIdForUser(id, userId);
  return spreadsheet ? spreadsheet.versions : [];
}

export function restoreSpreadsheetVersion(id: string, userId: string, versionId: string) {
  const spreadsheet = getSpreadsheetByIdForUser(id, userId);
  if (!spreadsheet || !userCanWriteWorkspace(userId, spreadsheet.workspaceId)) return undefined;

  const version = spreadsheet.versions.find((item) => item.id === versionId);
  if (!version) return undefined;

  spreadsheet.name = version.name;
  spreadsheet.sheets = structuredClone(version.sheets);
  spreadsheet.updatedAt = new Date().toISOString();
  spreadsheet.version += 1;
  spreadsheet.versions.push({
    id: randomUUID(),
    createdAt: spreadsheet.updatedAt,
    name: version.name,
    sheets: structuredClone(version.sheets),
    note: "Restored from version",
  });

  saveStore();
  return spreadsheet;
}

export function getQuizById(id: string) { return quizzes.find((quiz) => quiz.id === id); }
export function createQuiz(data: { title: string; description: string; questions: Question[]; ownerUserId: string; sourceDocumentId: string }) {
  const quiz: Quiz = { id: randomUUID(), title: data.title, description: data.description, questions: data.questions, ownerUserId: data.ownerUserId, sourceDocumentId: data.sourceDocumentId, createdAt: new Date().toISOString() };
  quizzes.unshift(quiz); saveStore(); return quiz;
}

export function createAttempt(data: { userId: string; quizId: string; score: number; totalQuestions: number; percentage: number; passed: boolean }) {
  const attempt: Attempt = { id: randomUUID(), userId: data.userId, quizId: data.quizId, score: data.score, totalQuestions: data.totalQuestions, percentage: data.percentage, passed: data.passed, createdAt: new Date().toISOString() };
  attempts.push(attempt); saveStore(); return attempt;
}

export function createUploadedDocument(data: {
  filename: string; originalName: string; mimeType: string; size: number; url: string;
  extractedText?: string; pages?: DocumentPage[]; ownerUserId?: string;
}) {
  const document: UploadedDocument = {
    id: randomUUID(), filename: data.filename, originalName: data.originalName, mimeType: data.mimeType,
    size: data.size, url: data.url, uploadedAt: new Date().toISOString(), extractedText: data.extractedText,
    pages: data.pages, ownerUserId: data.ownerUserId,
  };
  uploadedDocuments.push(document); saveStore(); return document;
}

export function getUploadedDocumentById(id: string) { return uploadedDocuments.find((document) => document.id === id); }
export function getUploadedDocumentByIdForUser(id: string, userId: string) {
  return uploadedDocuments.find((document) => document.id === id && document.ownerUserId === userId);
}


export function createProject(data: { ownerUserId: string; workspaceId: string; space: IiaProject["space"]; name: string; description?: string }) {
  if (!userCanWriteWorkspace(data.ownerUserId, data.workspaceId)) return undefined;
  const name = data.name.trim().slice(0, 120);
  if (!name) return undefined;
  const now = new Date().toISOString();
  const project: IiaProject = { id: randomUUID(), ownerUserId: data.ownerUserId, workspaceId: data.workspaceId, space: data.space, name, description: (data.description || "").trim().slice(0, 1000), createdAt: now, updatedAt: now, archived: false };
  projects.unshift(project); saveStore(); return project;
}
export function listProjectsForUser(userId: string, space?: IiaProject["space"], workspaceId?: string) {
  return projects.filter((p) => userHasWorkspaceAccess(userId, p.workspaceId) && !p.archived && (!space || p.space === space) && (!workspaceId || p.workspaceId === workspaceId)).sort((a,b) => Date.parse(b.updatedAt)-Date.parse(a.updatedAt));
}
export function getProjectForUser(id: string, userId: string) { return projects.find((p) => p.id === id && userHasWorkspaceAccess(userId, p.workspaceId) && !p.archived); }
export function updateProjectForUser(id: string, userId: string, patch: { name?: string; description?: string; archived?: boolean }) {
  const p = getProjectForUser(id,userId); if (!p || !userCanWriteWorkspace(userId, p.workspaceId)) return undefined;
  if (typeof patch.name === "string" && patch.name.trim()) p.name = patch.name.trim().slice(0,120);
  if (typeof patch.description === "string") p.description = patch.description.trim().slice(0,1000);
  if (typeof patch.archived === "boolean") p.archived = patch.archived;
  p.updatedAt = new Date().toISOString(); saveStore(); return p;
}
export function createDiaConversation(data: { ownerUserId: string; workspaceId: string; space: DiaConversation["space"]; projectId?: string; title?: string }) {
  if (!userHasWorkspaceAccess(data.ownerUserId,data.workspaceId)) return undefined;
  if (data.projectId && !getProjectForUser(data.projectId,data.ownerUserId)) return undefined;
  const now = new Date().toISOString();
  const c: DiaConversation = { id: randomUUID(), ownerUserId: data.ownerUserId, workspaceId: data.workspaceId, space: data.space, projectId: data.projectId, title: (data.title || "New conversation").trim().slice(0,120), messages: [], createdAt: now, updatedAt: now };
  diaConversations.unshift(c); saveStore(); return c;
}
export function listDiaConversationsForUser(userId: string, workspaceId?: string, projectId?: string) {
  return diaConversations.filter((c) => c.ownerUserId === userId && (!workspaceId || c.workspaceId === workspaceId) && (!projectId || c.projectId === projectId)).sort((a,b) => Date.parse(b.updatedAt)-Date.parse(a.updatedAt)).slice(0,100);
}
export function getDiaConversationForUser(id: string, userId: string) { return diaConversations.find((c) => c.id === id && c.ownerUserId === userId); }
export function appendDiaMessages(id: string, userId: string, messages: DiaMessage[]) {
  const c = getDiaConversationForUser(id,userId); if (!c || c.messages.length + messages.length > 500) return undefined;
  c.messages.push(...messages); c.updatedAt = new Date().toISOString();
  if (c.messages.length === 2 && c.title === "New conversation") c.title = (messages.find((m) => m.role === "user")?.content || "New conversation").slice(0,80);
  saveStore(); return c;
}
export function deleteDiaConversationForUser(id: string,userId: string) {
  const index = diaConversations.findIndex((c) => c.id === id && c.ownerUserId === userId);
  if (index < 0) return false; diaConversations.splice(index,1); saveStore(); return true;
}


export function listInventoryForUser(userId: string, workspaceId?: string) {
  return inventoryItems
    .filter((item) => userHasWorkspaceAccess(userId, item.workspaceId) && (!workspaceId || item.workspaceId === workspaceId))
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

export function getInventoryItemForUser(id: string, userId: string) {
  return inventoryItems.find((item) => item.id === id && userHasWorkspaceAccess(userId, item.workspaceId));
}

export function createInventoryItem(data: {
  workspaceId: string; userId: string; sku?: string; name: string; description?: string;
  quantity?: number; unit?: string; reorderLevel?: number; cost?: number; price?: number;
}) {
  if (!userCanWriteWorkspace(data.userId, data.workspaceId)) return undefined;
  const name = data.name.trim().slice(0, 160);
  if (!name) return undefined;
  const now = new Date().toISOString();
  const item: InventoryItem = {
    id: randomUUID(), workspaceId: data.workspaceId, sku: (data.sku || "").trim().slice(0, 80),
    name, description: (data.description || "").trim().slice(0, 1000),
    quantity: Number.isFinite(data.quantity) ? Math.max(0, data.quantity as number) : 0,
    unit: (data.unit || "unit").trim().slice(0, 40) || "unit",
    reorderLevel: Number.isFinite(data.reorderLevel) ? Math.max(0, data.reorderLevel as number) : 0,
    cost: Number.isFinite(data.cost) ? Math.max(0, data.cost as number) : 0,
    price: Number.isFinite(data.price) ? Math.max(0, data.price as number) : 0,
    createdByUserId: data.userId, createdAt: now, updatedAt: now,
  };
  inventoryItems.unshift(item);
  saveStore();
  return item;
}

export function updateInventoryItem(id: string, userId: string, patch: Partial<Omit<InventoryItem, "id"|"workspaceId"|"createdByUserId"|"createdAt"|"updatedAt">>) {
  const item = getInventoryItemForUser(id, userId);
  if (!item || !userCanWriteWorkspace(userId, item.workspaceId)) return undefined;
  if (typeof patch.sku === "string") item.sku = patch.sku.trim().slice(0, 80);
  if (typeof patch.name === "string" && patch.name.trim()) item.name = patch.name.trim().slice(0, 160);
  if (typeof patch.description === "string") item.description = patch.description.trim().slice(0, 1000);
  if (typeof patch.quantity === "number" && Number.isFinite(patch.quantity)) item.quantity = Math.max(0, patch.quantity);
  if (typeof patch.unit === "string" && patch.unit.trim()) item.unit = patch.unit.trim().slice(0, 40);
  if (typeof patch.reorderLevel === "number" && Number.isFinite(patch.reorderLevel)) item.reorderLevel = Math.max(0, patch.reorderLevel);
  if (typeof patch.cost === "number" && Number.isFinite(patch.cost)) item.cost = Math.max(0, patch.cost);
  if (typeof patch.price === "number" && Number.isFinite(patch.price)) item.price = Math.max(0, patch.price);
  item.updatedAt = new Date().toISOString();
  saveStore();
  return item;
}

export function deleteInventoryItem(id: string, userId: string) {
  const item = getInventoryItemForUser(id, userId);
  if (!item || !userCanManageWorkspace(userId, item.workspaceId)) return false;
  const index = inventoryItems.findIndex((candidate) => candidate.id === id);
  if (index < 0) return false;
  inventoryItems.splice(index, 1);
  saveStore();
  return true;
}
