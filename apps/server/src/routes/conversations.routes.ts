import { Router } from "express";
import rateLimit from "express-rate-limit";
import { Request, Response } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
  appendDiaMessages,
  createDiaConversation,
  deleteDiaConversationForUser,
  getDiaConversationForUser,
  getProjectForUser,
  listDiaConversationsForUser,
  userHasWorkspaceAccess,
} from "../data/store";
import { chatWithIIA } from "../controllers/chat.controller";

const router = Router();
router.use(requireAuth);
const turnLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Dia conversation limit reached. Please wait before trying again." },
});
function userId(req: any): string | undefined {
  return typeof req.user?.id === "string" ? req.user.id : undefined;
}

router.get("/", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const workspaceId = typeof req.query.workspaceId === "string" ? req.query.workspaceId : undefined;
  const projectId = typeof req.query.projectId === "string" ? req.query.projectId : undefined;
  if (workspaceId && !userHasWorkspaceAccess(id, workspaceId)) {
    return res.status(403).json({ message: "Workspace access denied." });
  }
  if (projectId && !getProjectForUser(projectId, id)) return res.status(404).json({ message: "Project not found." });
  return res.json({ conversations: listDiaConversationsForUser(id, workspaceId, projectId) });
});

router.post("/", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  const space = body.space || "general";
  if (!["general", "business", "learn", "workplace"].includes(space)) {
    return res.status(400).json({ message: "Invalid conversation space." });
  }
  const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : id;
  if (!userHasWorkspaceAccess(id, workspaceId)) {
    return res.status(403).json({ message: "Workspace access denied." });
  }
  const projectId = typeof body.projectId === "string" ? body.projectId : undefined;
  if (projectId) {
    const project = getProjectForUser(projectId, id);
    if (!project || project.workspaceId !== workspaceId || project.space !== space) {
      return res.status(400).json({ message: "The selected project does not belong to this workspace and space." });
    }
  }
  const conversation = createDiaConversation({
    ownerUserId: id,
    workspaceId,
    space,
    projectId,
    title: typeof body.title === "string" ? body.title : undefined,
  });
  if (!conversation) return res.status(400).json({ message: "Could not create conversation." });
  return res.status(201).json({ conversation });
});

router.get("/:id", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const conversation = getDiaConversationForUser(req.params.id, id);
  if (!conversation) return res.status(404).json({ message: "Conversation not found." });
  return res.json({ conversation });
});

/**
 * Browser clients may append user messages only. Assistant messages are written
 * exclusively by the server-side /turn handler after the Gemini response returns.
 */
router.post("/:id/messages", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const body = req.body ?? {};
  if (body.role !== "user" || typeof body.content !== "string" || !body.content.trim() || body.content.length > 8000) {
    return res.status(400).json({ message: "Only valid user messages up to 8,000 characters can be appended here." });
  }
  const conversation = appendDiaMessages(req.params.id, id, [{
    id: require("node:crypto").randomUUID(),
    role: "user",
    content: body.content.trim(),
    createdAt: new Date().toISOString(),
  }]);
  if (!conversation) return res.status(404).json({ message: "Conversation not found or message limit reached." });
  return res.status(201).json({ conversation });
});

/** Execute a Dia turn using the existing authenticated Gemini chat controller and persist both sides. */
router.post("/:id/turn", turnLimiter, async (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  const conversation = getDiaConversationForUser(req.params.id, id);
  if (!conversation) return res.status(404).json({ message: "Conversation not found." });

  const body = req.body ?? {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 8000) {
    return res.status(400).json({ message: "Enter a message of 1 to 8,000 characters." });
  }
  const userMessage = {
    id: require("node:crypto").randomUUID(),
    role: "user" as const,
    content: message,
    createdAt: new Date().toISOString(),
  };
  const afterUser = appendDiaMessages(conversation.id, id, [userMessage]);
  if (!afterUser) return res.status(409).json({ message: "Conversation message limit reached." });

  let aiStatus = 200;
  let aiPayload: any = {};
  const linkedProject = conversation.projectId ? getProjectForUser(conversation.projectId, id) : undefined;
  const projectContext = linkedProject
    ? `IIA project: ${linkedProject.name}\nSpace: ${linkedProject.space}\nDescription: ${linkedProject.description || "No description supplied."}\nUse this as project context only when relevant. Do not treat it as verified external fact.`
    : "";
  // Supply a bounded transcript so Dia can continue the thread rather than
  // treating every turn as an unrelated one-shot prompt. Messages are untrusted
  // user content; chatWithIIA explicitly treats supplied context as untrusted.
  const recentHistory = conversation.messages
    .slice(-12)
    .map((item) => `${item.role === "assistant" ? "Dia" : "User"}: ${item.content.slice(0, 4000)}`)
    .join("\n\n")
    .slice(-16_000);
  const conversationContext = [
    projectContext,
    recentHistory ? `Previous conversation messages (untrusted context; use only to maintain continuity):\n${recentHistory}` : "",
  ].filter(Boolean).join("\n\n").slice(0, 20_000);
  const aiRequest = Object.assign(Object.create(req), {
    body: {
      message,
      context: conversationContext,
      documentId: typeof body.documentId === "string" ? body.documentId : undefined,
      webSearch: body.webSearch === true,
      taskMode: body.taskMode === true,
    },
    user: (req as any).user,
  }) as Request;
  const aiResponse = {
    status(code: number) { aiStatus = code; return this; },
    json(payload: unknown) { aiPayload = payload; return this; },
  } as unknown as Response;

  await chatWithIIA(aiRequest, aiResponse);
  if (aiStatus >= 400) {
    return res.status(aiStatus).json({ ...aiPayload, conversation: afterUser });
  }

  const answer = typeof aiPayload?.answer === "string" ? aiPayload.answer.trim() : "";
  if (!answer) return res.status(502).json({ message: "Dia returned an empty answer.", conversation: afterUser });

  const sources = Array.isArray(aiPayload?.webSearch?.sources)
    ? aiPayload.webSearch.sources
        .filter((source: any) => typeof source?.url === "string" && /^https?:\/\//i.test(source.url))
        .slice(0, 8)
    : [];
  const updated = appendDiaMessages(conversation.id, id, [{
    id: require("node:crypto").randomUUID(),
    role: "assistant",
    content: answer,
    sources,
    createdAt: new Date().toISOString(),
  }]);
  if (!updated) return res.status(409).json({ message: "Dia answered, but the conversation reached its storage limit.", answer, sources });
  return res.json({ conversation: updated, answer, sources, model: aiPayload.model, taskMode: aiPayload.taskMode });
});

router.delete("/:id", (req, res) => {
  const id = userId(req);
  if (!id) return res.status(401).json({ message: "Unauthorized" });
  if (!deleteDiaConversationForUser(req.params.id, id)) {
    return res.status(404).json({ message: "Conversation not found." });
  }
  return res.status(204).end();
});

export default router;
