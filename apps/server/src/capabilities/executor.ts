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
export type EngineeringSpecification = { projectType?: string; discipline?: string; standard?: string; jurisdiction?: string; deliverable?: string; data?: string; assumptions?: string; };
export type CapabilityInput = { message: string; bookSpec?: BookSpecification; engineeringSpec?: EngineeringSpecification; projectContext?: Array<{kind:string;title:string;content:string}> };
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


function validateEngineeringSpec(value: unknown): EngineeringSpecification | undefined {
  if (value === undefined) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new CapabilityExecutionError("engineeringSpec must be an object.", 400);
  const s=value as Record<string,unknown>;
  const out: EngineeringSpecification={};
  for (const field of ["projectType","discipline","standard","jurisdiction","deliverable","data","assumptions"]) {
    const v=s[field]; if(v===undefined) continue;
    if(typeof v!=="string") throw new CapabilityExecutionError("engineeringSpec."+field+" must be text.",400);
    if(v.length>12000) throw new CapabilityExecutionError("engineeringSpec."+field+" is too long.",413);
    (out as any)[field]=v.trim();
  }
  return out;
}
export function buildEngineeringPrompt(input: CapabilityInput, mode: "boq"|"qaqc"|"report"): string {
  const s=input.engineeringSpec||{};
  const task = mode==="boq"
    ? "Produce a traceable BOQ/quantity-analysis draft. Show item, description, unit, formula, inputs, calculated quantity and assumptions. Never invent missing dimensions or rates; mark unknowns as TBD."
    : mode==="qaqc"
    ? "Produce a structured QA/QC report with inspection scope, supplied observations, specification references, records, acceptance checks, NCR/review flags and corrective actions. Never declare compliance when evidence is missing."
    : "Produce a professional construction method statement or site progress report based only on supplied facts. Separate facts, assumptions, risks, dependencies and items requiring engineer/client approval.";
  return ["You are the IIA Engineering Agent.","Engineering outputs are decision-support drafts and require qualified engineer review before construction, payment, certification or contractual use.",task,
    `Project type: ${s.projectType||"not provided"}`,`Discipline: ${s.discipline||"civil"}`,`Standard/jurisdiction: ${s.standard||"not provided"} / ${s.jurisdiction||"not provided"}`,
    `Requested deliverable: ${s.deliverable||mode}`,`Data: ${s.data||input.message}`,`Assumptions: ${s.assumptions||"State assumptions explicitly."}`,`Project context: ${input.projectContext?.map((x)=>`[${x.kind}] ${x.title}: ${x.content}`).join("\n") || "none provided"}`,
    "Return Markdown. Preserve units and source facts. Include a verification checklist and unresolved inputs."].join("\n");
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

  const engineeringSpec = validateEngineeringSpec(record.engineeringSpec);
  const projectContext = Array.isArray(record.projectContext)
    ? record.projectContext.slice(0, 50).map((item: any) => ({
        kind: String(item?.kind || "note"),
        title: String(item?.title || "").slice(0, 200),
        content: String(item?.content || "").slice(0, 20000),
      }))
    : undefined;

  const normalized: CapabilityInput = { message: message.trim() };
  if (engineeringSpec !== undefined) normalized.engineeringSpec = engineeringSpec;
  if (projectContext !== undefined) normalized.projectContext = projectContext;

  if (record.bookSpec === undefined) return normalized;
  if (!record.bookSpec || typeof record.bookSpec !== "object" || Array.isArray(record.bookSpec)) {
    throw new CapabilityExecutionError("bookSpec must be an object.", 400);
  }
  const spec = record.bookSpec as Record<string, unknown>;
  normalized.bookSpec = {
    title: boundedString(spec.title, "title", 200),
    audience: boundedString(spec.audience, "audience", 300),
    language: boundedString(spec.language, "language", 80),
    chapterCount: boundedInteger(spec.chapterCount, "chapterCount", 1, 8),
    style: boundedString(spec.style, "style", 300),
    requirements: boundedString(spec.requirements, "requirements", 8000),
    maxWords: boundedInteger(spec.maxWords, "maxWords", 300, 1800),
  };
  return normalized;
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
  "IIA-0013": async (input, runner) => runner(buildEngineeringPrompt(input, "boq")),
  "IIA-0014": async (input, runner) => runner(buildEngineeringPrompt(input, "qaqc")),
  "IIA-0015": async (input, runner) => runner(buildEngineeringPrompt(input, "report")),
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
