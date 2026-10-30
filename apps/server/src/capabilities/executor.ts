import { getCapabilitySummary, listCapabilities } from "./registry";
import { generateGeminiText, type GeminiTextResult } from "../services/gemini.service";

export class CapabilityExecutionError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "CapabilityExecutionError";
  }
}

export type CapabilityInput = { message: string };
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

/**
 * Explicit allowlist: capabilities cannot execute arbitrary code or resolve
 * handlers from user-controlled names. Add a handler only with its tests.
 */
const handlers: Record<string, (input: CapabilityInput, runner: CapabilityRunner) => Promise<GeminiTextResult>> = {
  "IIA-0001": async (input, runner) => runner(input.message),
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
  const input = validateCapabilityInput(rawInput);
  return handler(input, runner);
}

export function getExecutableCapabilityIds(): string[] {
  return Object.keys(handlers).filter((id) => listCapabilities().some((item) => item.id === id));
}
