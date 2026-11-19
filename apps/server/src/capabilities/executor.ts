import { listCapabilities } from "./registry";
import { generateGeminiText, type GeminiTextResult } from "../services/gemini.service";

export class CapabilityExecutionError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "CapabilityExecutionError";
  }
}

export type BookSpecification = {
  title?: string;
  audience?: string;
  language?: string;
  chapterCount?: number;
  style?: string;
  requirements?: string;
  maxWords?: number;
};
export type CapabilityInput = { message: string; bookSpec?: BookSpecification };
export type CapabilityRunner = (message: string) => Promise<GeminiTextResult>;

function boundedString(value: unknown, field: string, maxLength: number): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new CapabilityExecutionError(`bookSpec.${field} must be text.`, 400);
  const normalized = value.trim();
  if (normalized.length > maxLength) throw new CapabilityExecutionError(`bookSpec.${field} exceeds ${maxLength} characters.`, 413);
  return normalized;
}

function boundedInteger(value: unknown, field: string, minimum: number, maximum: number): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !Number.isInteger(value) || value < minimum || value > maximum) {
    throw new CapabilityExecutionError(`bookSpec.${field} must be an integer from ${minimum} to ${maximum}.`, 400);
  }
  return value;
}

export function validateCapabilityInput(input: unknown): CapabilityInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new CapabilityExecutionError("Capability input must be an object.", 400);
  }
  const record = input as Record<string, unknown>;
  const message = record.message;
  if (typeof message !== "string" || !message.trim()) {
    throw new CapabilityExecutionError("A non-empty message is required.", 400);
  }
  if (message.trim().length > 8000) {
    throw new CapabilityExecutionError("Please keep each message under 8,000 characters.", 413);
  }

  if (record.bookSpec === undefined) return { message: message.trim() };
  if (!record.bookSpec || typeof record.bookSpec !== "object" || Array.isArray(record.bookSpec)) {
    throw new CapabilityExecutionError("bookSpec must be an object.", 400);
  }
  const spec = record.bookSpec as Record<string, unknown>;
  return {
    message: message.trim(),
    bookSpec: {
      title: boundedString(spec.title, "title", 200),
      audience: boundedString(spec.audience, "audience", 300),
      language: boundedString(spec.language, "language", 80),
      chapterCount: boundedInteger(spec.chapterCount, "chapterCount", 1, 8),
      style: boundedString(spec.style, "style", 300),
      requirements: boundedString(spec.requirements, "requirements", 8000),
      maxWords: boundedInteger(spec.maxWords, "maxWords", 300, 1800),
    },
  };
}

export function buildBookPrompt(input: CapabilityInput): string {
  const spec = input.bookSpec || {};
  const chapters = spec.chapterCount ?? 8;
  const maxWords = spec.maxWords ?? 1500;
  return [
    "You are the IIA Book Production Agent.",
    "Create a concise short-form manuscript draft, not a full-length commercial publication or a mere outline.",
    "Return Markdown only. Do not fabricate bibliography entries or claim professional certification.",
    `Title: ${spec.title || "Untitled Book"}`,
    `Audience: ${spec.audience || "general readers"}`,
    `Language: ${spec.language || "English"}`,
    `Chapter count: ${chapters}`,
    `Style: ${spec.style || "clear, practical, structured"}`,
    `Requirements: ${spec.requirements || input.message}`,
    `Maximum manuscript words: ${maxWords}`,
    "Include a title page, contents, introduction, numbered short chapters, practical examples where appropriate, and a conclusion. Add a bibliography only when reading material is provided.",
    "Stay within the requested word limit and model output capacity. Clearly label assumptions and limitations. Keep terminology consistent. If a full-length book is needed, state that chapter-by-chapter production is a separate next stage.",
  ].join("\n");
}

const handlers: Record<string, (input: CapabilityInput, runner: CapabilityRunner) => Promise<GeminiTextResult>> = {
  "IIA-0001": async (input, runner) => runner(input.message),
  "IIA-0012": async (input, runner) => runner(buildBookPrompt(input)),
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
