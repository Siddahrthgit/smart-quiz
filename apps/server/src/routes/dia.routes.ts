import { Router } from "express";
import rateLimit from "express-rate-limit";
import { executeCapability } from "../capabilities/executor";
import { listCapabilities } from "../capabilities/registry";
import { matchDiaCapabilities } from "../capabilities/dia-planner";
import { GeminiProviderError, generateGeminiText, shouldUseGoogleSearch } from "../services/gemini.service";

const router = Router();
const diaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Dia is receiving too many requests. Please wait a few minutes and try again." },
});

router.post("/plan", diaLimiter, async (req, res) => {
  const task = typeof req.body?.task === "string" ? req.body.task.trim() : "";
  const constraints = typeof req.body?.constraints === "string" ? req.body.constraints.trim() : "";
  if (!task) return res.status(400).json({ message: "Describe the outcome you want Dia to help you achieve." });
  if (task.length > 8000 || constraints.length > 3000) {
    return res.status(413).json({ message: "Keep the task under 8,000 characters and constraints under 3,000 characters." });
  }

  const matches = matchDiaCapabilities(task);
  const capabilityContext = listCapabilities().map((item) => ({
    id: item.id, name: item.name, status: item.status, category: item.category,
    description: item.description, humanApproval: item.humanApproval,
  }));
  const prompt = [
    "Prepare a practical Dia4AI task plan. This endpoint is planning only: do not claim to execute tools, create files, make purchases, contact people, or change external systems.",
    "Use only the capability registry below when describing Dia4AI availability. Clearly mark planned capabilities as not currently available.",
    "Return: understood goal, assumptions, proposed steps, expected deliverables, verification checks, missing information (only if essential), and risks/limitations.",
    "If no registered capability fits, say so and propose a custom-build scope rather than inventing availability.",
    "User task:", task,
    constraints ? "User constraints: " + constraints : "",
    "Capability registry JSON:", JSON.stringify(capabilityContext),
    "Potential matches JSON:", JSON.stringify(matches),
  ].filter(Boolean).join("\n\n");

  try {
    const result = await generateGeminiText(prompt, { useGoogleSearch: shouldUseGoogleSearch(task) });
    return res.json({
      mode: "planning_only",
      executed: false,
      goal: task,
      capabilityMatches: matches,
      plan: result.reply,
      sources: result.sources,
      researched: result.researched,
      model: result.model,
      nextAction: "Review this plan before starting a project or authorizing any execution.",
    });
  } catch (error) {
    if (error instanceof GeminiProviderError) {
      const status = error.status === 429 ? 429 : error.status === 401 || error.status === 403 ? 503 : error.status || 502;
      return res.status(status).json({ message: error.message });
    }
    console.error("Dia planning failed", error instanceof Error ? error.message : "unknown error");
    return res.status(502).json({ message: "Dia could not prepare a plan. Please try again shortly." });
  }
});

router.post("/", diaLimiter, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ message: "Please enter a question for Dia." });
  if (message.length > 8000) return res.status(413).json({ message: "Please keep each message under 8,000 characters." });

  try {
    return res.json(await executeCapability("IIA-0001", { message }));
  } catch (error) {
    if (error instanceof GeminiProviderError) {
      const status = error.status === 429 ? 429 : error.status === 401 || error.status === 403 ? 503 : error.status || 502;
      return res.status(status).json({ message: error.message });
    }
    console.error("Dia request failed", error instanceof Error ? error.message : "unknown error");
    return res.status(502).json({ message: "Dia could not complete this request. Please try again shortly." });
  }
});

export default router;
