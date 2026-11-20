import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../middleware/auth.middleware";
import { requireActiveIIAEntitlement } from "../middleware/entitlement.middleware";
import { getCapabilitySummary, listCapabilities } from "../capabilities/registry";
import { CapabilityExecutionError, executeCapability } from "../capabilities/executor";
import { GeminiProviderError } from "../services/gemini.service";

const router = Router();
const executeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many capability requests. Please wait a few minutes and try again." },
});

router.post("/:id/execute", executeLimiter, (req, res) => {
  const id = req.params.id;
  const capability = listCapabilities().find((item) => item.id === id);
  if (!capability || capability.status === "planned") {
    return res.status(404).json({ message: "Unknown or unavailable capability." });
  }
  if (capability.humanApproval) {
    return res.status(409).json({
      code: "IIA_HUMAN_APPROVAL_REQUIRED",
      message: "This capability must be submitted as a project job and explicitly approved before execution.",
      executionEndpoint: "/api/projects/:projectId/jobs",
    });
  }

  const run = async () => {
    try {
      const result = await executeCapability(id, req.body?.input);
      return res.json({ capabilityId: id, ...result });
    } catch (error) {
      if (error instanceof CapabilityExecutionError || error instanceof GeminiProviderError) {
        const status = error instanceof GeminiProviderError
          ? (error.status === 429 ? 429 : error.status === 401 || error.status === 403 ? 503 : error.status || 502)
          : error.status;
        return res.status(status).json({ message: error.message });
      }
      console.error("Capability execution failed", { id, error: error instanceof Error ? error.message : "unknown error" });
      return res.status(500).json({ message: "Capability execution failed unexpectedly." });
    }
  };

  if (capability.requiresActiveEntitlement) {
    return requireAuth(req, res, () => requireActiveIIAEntitlement(req, res, () => { void run(); }));
  }
  if (capability.requiresAuthentication) {
    return requireAuth(req, res, () => { void run(); });
  }
  return run();
});

router.get("/", (_req, res) => res.json({ summary: getCapabilitySummary(), capabilities: listCapabilities() }));

export default router;
