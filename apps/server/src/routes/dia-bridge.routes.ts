import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { assignDiaBridgeAgents, isDiaBridgeEvent, type DiaBridgeEvent } from "../agents/internal-workforce.registry";
import { createDiaBridgeCase, getDiaBridgeCase, listAllDiaBridgeCases, listDiaBridgeCases, updateDiaBridgeAnalysis } from "../data/dia-bridge.runtime";
import { generateGeminiText } from "../services/gemini.service";

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: "draft-8", legacyHeaders: false });
function userId(req: any): string | undefined { return typeof req.user?.id === "string" ? req.user.id : undefined; }
function isBridgeAdmin(id: string) {
  return (process.env.DIA_BRIDGE_ADMIN_USER_IDS || "").split(",").map((item) => item.trim()).filter(Boolean).includes(id);
}

router.use(requireAuth);

/** A single in-product entry point: the user submits once; Dia Bridge creates and tracks the case. */
router.post("/cases", limiter, async (req, res) => {
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const subject = typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
  const event = isDiaBridgeEvent(req.body?.event) ? req.body.event : "user_message";
  if (!message || message.length > 6000) return res.status(400).json({ message: "message must be between 1 and 6,000 characters." });
  if (subject.length > 160) return res.status(400).json({ message: "subject must be 160 characters or fewer." });

  const assignment = assignDiaBridgeAgents(event as DiaBridgeEvent);
  let item;
  try {
    item = createDiaBridgeCase({
      userId: uid, category: event, subject: subject || message.slice(0, 100), message,
      agentPlan: assignment.agents.map((agent) => ({ id: agent.id, name: agent.name })),
    });
  } catch (error) {
    return res.status(503).json({ message: error instanceof Error ? error.message : "Dia Bridge is unavailable." });
  }

  // Bounded first-pass analysis. It drafts a response for review; it never sends,
  // changes an account, issues money, or claims resolution.
  try {
    const result = await generateGeminiText([
      "You are Dia Bridge, the internal customer-operations team for Dia4AI.",
      "Analyze the user's request. Return concise JSON with keys summary, priority, responseDraft, escalationReason.",
      "priority must be low, normal, high, or urgent. responseDraft is a helpful user-facing draft grounded only in known information.",
      "If the request needs account access, payment/refund action, legal/financial commitment, security investigation, or information not available, explain that human review is required in escalationReason.",
      "Do not claim an action has been completed. Do not invent product capabilities or account/order facts.",
      "User request:", message,
    ].join("\n"), { useGoogleSearch: false });
    let parsed: any = {};
    try {
      const cleaned = result.reply.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { summary: result.reply.slice(0, 1200), responseDraft: "Thanks for contacting Dia4AI. Our team has received your request and will review it.", priority: "normal", escalationReason: "The agent response needs human review." };
    }
    const priority = ["low","normal","high","urgent"].includes(parsed.priority) ? parsed.priority : "normal";
    const updated = updateDiaBridgeAnalysis({
      caseId: item.id, userId: uid,
      summary: typeof parsed.summary === "string" ? parsed.summary.slice(0, 2000) : "Request reviewed by Dia Bridge.",
      responseDraft: typeof parsed.responseDraft === "string" ? parsed.responseDraft.slice(0, 3000) : "Thanks for contacting Dia4AI. Your request has been received for review.",
      priority,
      escalationReason: typeof parsed.escalationReason === "string" && parsed.escalationReason.trim() ? parsed.escalationReason.slice(0, 1000) : undefined,
    });
    return res.status(202).json({ case: updated, agent: "Dia Bridge", message: "Your request is recorded. The response is a draft and may require team review." });
  } catch {
    return res.status(202).json({ case: item, agent: "Dia Bridge", message: "Your request is safely recorded. Automated analysis is temporarily unavailable; the case remains open for review." });
  }
});

router.get("/cases", (req, res) => {
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  return res.json({ cases: listDiaBridgeCases(uid) });
});

router.get("/cases/:caseId", (req, res) => {
  const uid = userId(req);
  if (!uid) return res.status(401).json({ message: "Unauthorized" });
  const item = getDiaBridgeCase(req.params.caseId, uid);
  return item ? res.json({ case: item }) : res.status(404).json({ message: "Case not found." });
});

/** Private operations inbox. Configure exact internal user IDs server-side. */
router.get("/operations/inbox", (req, res) => {
  const uid = userId(req);
  if (!uid || !isBridgeAdmin(uid)) return res.status(403).json({ message: "Dia Bridge operations access denied." });
  return res.json({ cases: listAllDiaBridgeCases() });
});

export default router;
