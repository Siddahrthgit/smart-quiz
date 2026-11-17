import { listCapabilities } from "./registry";
import { generateGeminiText, type GeminiTextResult } from "../services/gemini.service";

export class CapabilityExecutionError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "CapabilityExecutionError";
  }
}

export type CapabilityInput = { message: string; bookSpec?: {
  title?: string; audience?: string; language?: string; chapterCount?: number;
  style?: string; requirements?: string; maxWords?: number;
} };
export type CapabilityRunner = (message: string) => Promise<GeminiTextResult>;

export function validateCapabilityInput(input: unknown): CapabilityInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new CapabilityExecutionError("Capability input must be an object.", 400);
  }
  const message = (input as Record<string, unknown>).message;
  if (typeof message !== "string" || !message.trim()) {
    throw new CapabilityExecutionError("A non-empty message is required.", 400);
  }
  if (message.trim().length > 8000) {
    throw new CapabilityExecutionError("Please keep each message under 8,000 characters.", 413);
  }
  return { message: message.trim() };
}

const handlers: Record<string, (input: CapabilityInput, runner: CapabilityRunner) => Promise<GeminiTextResult>> = {
  "IIA-0001": async (input, runner) => runner(input.message),
  "IIA-0012": async (input, runner) => {
    const spec = input.bookSpec || {};
    const chapters = Math.max(1, Math.min(Number(spec.chapterCount || 10), 30));
    const maxWords = Math.max(1000, Math.min(Number(spec.maxWords || 25000), 50000));
    const prompt = [
      "You are the IIA Book Production Agent.",
      "Create a coherent book manuscript, not an outline.",
      "Return Markdown only. Do not invent citations or claim professional certification.",
      `Title: ${String(spec.title || "Untitled Book")}`,
      `Audience: ${String(spec.audience || "general readers")}`,
      `Language: ${String(spec.language || "English")}`,
      `Chapter count: ${chapters}`,
      `Style: ${String(spec.style || "clear, practical, structured")}`,
      `Requirements: ${String(spec.requirements || input.message)}`,
      `Maximum manuscript words: ${maxWords}`,
      "Include title page, contents, introduction, numbered chapters, practical examples where appropriate, conclusion, and references only when sources are actually supplied.",
      "Clearly label assumptions and limitations. Keep terminology and facts consistent across chapters."
    ].join("\\n");
    return runner(prompt);
  },
};

export async function executeCapability(
  id: string,
  rawInput: unknown,
  runner: CapabilityRunner = generateGeminiText,
): Promise<GeminiTextResult> {
  const capability = listCapabilities().find((item) => item.id === id);
  if (!capability || capability.status === "planned") {
    throw new CapabilityExecutionError("Unknown or unavailable capability.", 404);
  }
  const handler = handlers[id];
  if (!handler) throw new CapabilityExecutionError("Capability handler is not available.", 503);
  return handler(validateCapabilityInput(rawInput), runner);
}

export function getExecutableCapabilityIds(): string[] {
  return Object.keys(handlers).filter((id) => listCapabilities().some((item) => item.id === id));
}
