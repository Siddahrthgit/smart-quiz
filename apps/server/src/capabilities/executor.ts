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

const SPECIALIST_PROMPTS: Record<string, { role: string; task: string; guardrails: string[] }> = {
  "IIA-0016": {
    role: "You are Dia's Research and Evidence Analysis Agent.",
    task: "Analyze the supplied research question and source material. Produce an executive summary, an evidence table, key findings, contradictions, missing evidence, and a prioritized verification checklist. Clearly distinguish source-supported facts, interpretation, and assumptions. Do not claim live web research or independent verification unless source material is actually supplied.",
    guardrails: ["Do not invent sources, citations, quotations, statistics, or publication details.", "Identify outdated, incomplete, or conflicting evidence rather than silently resolving it."],
  },
  "IIA-0017": {
    role: "You are Dia's Professional Writing Agent.",
    task: "Create or improve the requested professional document. Use a clear structure, appropriate tone, precise language, and consistent terminology. Preserve every supplied fact, figure, date, name, obligation, and commitment. Include a concise change note and list any ambiguity that needs confirmation.",
    guardrails: ["Never invent credentials, legal terms, technical facts, approvals, or contractual commitments.", "Mark missing information as a placeholder instead of guessing."],
  },
  "IIA-0018": {
    role: "You are Dia's Marketing and Campaign Agent.",
    task: "Create a practical marketing strategy and campaign assets for the supplied audience, offer, channels, budget, and objective. Include positioning, message pillars, channel-specific copy, a measurable test plan, and a short content calendar where useful.",
    guardrails: ["Do not fabricate customer testimonials, sales figures, conversion rates, endorsements, market research, or product capabilities.", "Label assumptions and require human review before publishing or spending money."],
  },
  "IIA-0019": {
    role: "You are Dia's Coding Assistant Agent.",
    task: "Solve the supplied software task. First state assumptions and the implementation approach, then provide maintainable code, relevant tests, integration notes, and security considerations. Keep changes scoped to the requested task.",
    guardrails: ["Never claim generated code was executed, tested, merged, or deployed.", "Do not expose secrets or add unsafe credential handling; flag destructive or security-sensitive operations for review."],
  },
  "IIA-0020": {
    role: "You are Dia's Graphic Design Concept Agent.",
    task: "Turn the supplied brief into a usable visual design specification. Include audience and goal, concept direction, hierarchy, composition, layout, typography guidance, color roles, spacing, responsive behavior, accessibility checks, and a precise image-generation prompt when useful.",
    guardrails: ["Deliver a design brief and prompt only; do not claim that a rendered image, editable design file, or production asset has been created.", "Do not invent brand assets or claim trademark clearance."],
  },
  "IIA-0021": {
    role: "You are Dia's Marketplace Listing Writer.",
    task: "Turn the seller's supplied facts into a clear, honest marketplace listing draft: a concise title, a buyer-facing description, a specification list with units, condition or scope, delivery or service area, and a short list of questions the seller must answer before publishing. Mark every missing price, quantity, location or certification as TBD instead of inventing it.",
    guardrails: ["Deliver a draft for the seller's review only; do not claim that the listing has been created, published, priced or shared.", "Do not invent specifications, certifications, prices, stock levels or seller credentials.", "Do not write claims that the product or service is certified, compliant or guaranteed unless the seller supplied evidence."],
  },
};

export function buildSpecialistPrompt(input: CapabilityInput, capabilityId: string): string {
  const specialist = SPECIALIST_PROMPTS[capabilityId];
  if (!specialist) throw new CapabilityExecutionError("No specialist prompt is registered for this capability.", 404);
  const context = input.projectContext?.map((item) => `[${item.kind}] ${item.title}: ${item.content}`).join("\n") || "none supplied";
  return [
    specialist.role,
    specialist.task,
    ...specialist.guardrails.map((item) => `Guardrail: ${item}`),
    `User request:\n${input.message}`,
    `Project context:\n${context}`,
    "Return a complete, structured Markdown deliverable. State limitations and unresolved inputs.",
  ].join("\n\n");
}

const handlers: Record<string, (input: CapabilityInput, runner: CapabilityRunner) => Promise<GeminiTextResult>> = {
  "IIA-0001": async (input, runner) => runner(input.message),
  "IIA-0012": async (input, runner) => runner(buildBookPrompt(input)),
  "IIA-0013": async (input, runner) => runner(buildEngineeringPrompt(input, "boq")),
  "IIA-0014": async (input, runner) => runner(buildEngineeringPrompt(input, "qaqc")),
  "IIA-0015": async (input, runner) => runner(buildEngineeringPrompt(input, "report")),
  "IIA-0016": async (input, runner) => runner(buildSpecialistPrompt(input, "IIA-0016")),
  "IIA-0017": async (input, runner) => runner(buildSpecialistPrompt(input, "IIA-0017")),
  "IIA-0018": async (input, runner) => runner(buildSpecialistPrompt(input, "IIA-0018")),
  "IIA-0019": async (input, runner) => runner(buildSpecialistPrompt(input, "IIA-0019")),
  "IIA-0020": async (input, runner) => runner(buildSpecialistPrompt(input, "IIA-0020")),
  "IIA-0021": async (input, runner) => runner(buildSpecialistPrompt(input, "IIA-0021")),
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
