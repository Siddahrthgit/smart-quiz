export const CAPABILITY_CATEGORIES = [
  "conversation",
  "documents",
  "research",
  "writing",
  "business",
  "automation",
  "software",
  "education",
  "engineering",
  "productivity",
  "design",
  "marketing",
] as const;

export type CapabilityCategory = (typeof CAPABILITY_CATEGORIES)[number];
export type CapabilityStatus = "implemented" | "verified" | "planned";

export interface CapabilityDefinition {
  id: string;
  name: string;
  description: string;
  category: CapabilityCategory;
  status: CapabilityStatus;
  endpoint?: string;
  inputModes: readonly string[];
  outputModes: readonly string[];
  requiresAuthentication: boolean;
  requiresActiveEntitlement: boolean;
  humanApproval: boolean;
  agentId?: string;
  workflowId?: string;
  verificationPolicy?: string;
}

/**
 * Registry entries describe real application capabilities, not marketing
 * placeholders. Planned entries are visible as a roadmap only; they must not
 * be presented as usable tools. Change status to implemented only after the
 * route/handler exists, and to verified only after acceptance tests pass.
 */
const definitions: CapabilityDefinition[] = [
  {
    id: "IIA-0013",
    name: "Engineering BOQ and Quantity Analysis",
    description: "Analyze user-supplied civil engineering quantities and produce a traceable BOQ-style calculation draft with assumptions and review flags.",
    category: "engineering",
    status: "implemented",
    endpoint: "POST /api/projects/:projectId/jobs (requires explicit approval)",
    inputModes: ["text", "boq", "quantity-data"],
    outputModes: ["boq", "quantity-analysis", "assumptions", "review-flags"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
    agentId: "agent.engineering",
    workflowId: "workflow.engineering.boq.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0014",
    name: "Engineering QA/QC Report",
    description: "Draft a structured civil construction QA/QC report from supplied inspection facts, records, specifications and observations.",
    category: "engineering",
    status: "implemented",
    endpoint: "POST /api/projects/:projectId/jobs (requires explicit approval)",
    inputModes: ["text", "qa-records", "specification"],
    outputModes: ["qa-report", "nonconformities", "inspection-checklist"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
    agentId: "agent.engineering",
    workflowId: "workflow.engineering.qaqc.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0016",
    name: "Research and Evidence Analysis Agent",
    description: "Analyze user-provided source material, organize evidence, distinguish facts from assumptions, and identify claims that still need external verification.",
    category: "research",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0016/execute",
    inputModes: ["text", "source-notes"],
    outputModes: ["evidence-summary", "claim-checklist", "research-gaps"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
    agentId: "agent.research",
    workflowId: "workflow.research.evidence.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0017",
    name: "Professional Writing Agent",
    description: "Draft and improve professional documents while preserving supplied facts, figures, meaning, and commitments.",
    category: "writing",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0017/execute",
    inputModes: ["text", "document-brief"],
    outputModes: ["professional-document", "change-notes"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
    agentId: "agent.writer",
    workflowId: "workflow.writing.professional.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0018",
    name: "Marketing and Campaign Agent",
    description: "Create audience-aware marketing plans and campaign content without inventing testimonials, performance data, customer results, or product claims.",
    category: "marketing",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0018/execute",
    inputModes: ["text", "campaign-brief"],
    outputModes: ["campaign-plan", "channel-copy", "content-calendar"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
    agentId: "agent.marketing",
    workflowId: "workflow.marketing.campaign.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0019",
    name: "Coding Assistant Agent",
    description: "Generate, explain, review, and improve code with tests and implementation notes; generated code is not executed or deployed by this capability.",
    category: "software",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0019/execute",
    inputModes: ["text", "code", "technical-specification"],
    outputModes: ["source-code", "tests", "review-notes"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
    agentId: "agent.coder",
    workflowId: "workflow.software.coding.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0020",
    name: "Graphic Design Concept Agent",
    description: "Prepare visual concepts, layout specifications, brand direction, and image-generation briefs; it does not claim to deliver a rendered image file.",
    category: "design",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0020/execute",
    inputModes: ["text", "design-brief", "brand-guidelines"],
    outputModes: ["design-concept", "layout-specification", "visual-prompt"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
    agentId: "agent.design",
    workflowId: "workflow.design.concept.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0021",
    name: "Marketplace Listing Writer",
    description: "Draft a marketplace listing title, description, specifications and buyer-facing summary from seller-supplied facts for the seller to review. It does not create, publish, price or contact anyone on the marketplace.",
    category: "business",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0021/execute",
    inputModes: ["text", "product-facts", "service-facts"],
    outputModes: ["listing-draft", "specifications", "review-flags"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
    agentId: "agent.marketplace",
    workflowId: "workflow.marketplace.listing.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0015",
    name: "Construction Method and Work Report",
    description: "Draft a construction method statement or site progress report from supplied project facts, sequence, resources and constraints.",
    category: "engineering",
    status: "implemented",
    endpoint: "POST /api/projects/:projectId/jobs (requires explicit approval)",
    inputModes: ["text", "project-context"],
    outputModes: ["method-statement", "progress-report", "assumptions"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
    agentId: "agent.engineering",
    workflowId: "workflow.engineering.report.v1",
    verificationPolicy: "non_empty_text",
  },

  {
    id: "IIA-0012",
    name: "AI Book Builder",
    description: "Generate a concise short-form manuscript draft within Gemini output limits; full-length chapter-by-chapter publishing remains planned.",
    category: "writing",
    status: "implemented",
    endpoint: "POST /api/projects/:projectId/jobs (requires explicit approval)",
    inputModes: ["text", "book-spec"],
    outputModes: ["markdown", "book-manuscript"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
    agentId: "agent.book",
    workflowId: "workflow.book.production.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0001",
    name: "General AI conversation",
    description: "Send a message to Dia and receive a Gemini-generated response.",
    category: "conversation",
    status: "implemented",
    endpoint: "POST /api/capabilities/IIA-0001/execute",
    inputModes: ["text"],
    outputModes: ["text", "grounded-sources"],
    requiresAuthentication: false,
    requiresActiveEntitlement: false,
    humanApproval: false,
    agentId: "agent.dia",
    workflowId: "workflow.dia.conversation.v1",
    verificationPolicy: "non_empty_text",
  },
  {
    id: "IIA-0002",
    name: "PDF Study Assistant",
    description: "Ask questions about an uploaded PDF and receive answers grounded in its extracted content.",
    category: "education",
    status: "planned",
    inputModes: ["pdf", "text"],
    outputModes: ["text", "page-references"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
  },
  {
    id: "IIA-0003",
    name: "Quiz Generator",
    description: "Generate exam questions from a selected study document or topic.",
    category: "education",
    status: "planned",
    inputModes: ["pdf", "text"],
    outputModes: ["quiz", "answer-key", "explanations"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
  },
  {
    id: "IIA-0004",
    name: "Flashcard Builder",
    description: "Create and retain question-and-answer flashcards for spaced revision.",
    category: "education",
    status: "planned",
    inputModes: ["pdf", "text"],
    outputModes: ["flashcards"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
  },
  {
    id: "IIA-0005",
    name: "Study Planner",
    description: "Build a study schedule from exam dates, available hours, topics, and priorities.",
    category: "education",
    status: "planned",
    inputModes: ["text", "schedule"],
    outputModes: ["study-plan", "progress"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
  },
  {
    id: "IIA-0006",
    name: "Mock Examination",
    description: "Run a timed practice examination and report scores, explanations, and weak topics.",
    category: "education",
    status: "planned",
    inputModes: ["quiz", "schedule"],
    outputModes: ["score", "explanations", "topic-analysis"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: false,
  },
  {
    id: "IIA-0007",
    name: "Business Document Review",
    description: "Review supplied business documents for clarity, contradictions, omissions, and risks.",
    category: "business",
    status: "planned",
    inputModes: ["document", "text"],
    outputModes: ["review", "risk-notes", "recommendations"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
  },
  {
    id: "IIA-0008",
    name: "Business Document Rewrite",
    description: "Rewrite supplied business content while preserving facts, figures, and commitments.",
    category: "writing",
    status: "planned",
    inputModes: ["document", "text"],
    outputModes: ["document", "change-notes"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
  },
  {
    id: "IIA-0009",
    name: "Proposal and Report Drafting",
    description: "Draft structured proposals and reports from user-provided facts and audience requirements.",
    category: "writing",
    status: "planned",
    inputModes: ["text", "document"],
    outputModes: ["document"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
  },
  {
    id: "IIA-0010",
    name: "Meeting-to-Actions",
    description: "Extract decisions, action owners, due dates, and unresolved questions from meeting notes.",
    category: "productivity",
    status: "planned",
    inputModes: ["text", "document"],
    outputModes: ["action-list", "decisions", "open-questions"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
  },
  {
    id: "IIA-0011",
    name: "Spreadsheet Analysis",
    description: "Analyze supported spreadsheet data and report descriptive metrics and data-quality issues.",
    category: "business",
    status: "planned",
    inputModes: ["spreadsheet"],
    outputModes: ["analysis", "tables", "data-quality-notes"],
    requiresAuthentication: true,
    requiresActiveEntitlement: true,
    humanApproval: true,
  },
];

function validateDefinition(item: CapabilityDefinition): void {
  if (!/^IIA-\d{4}$/.test(item.id)) throw new Error(`Invalid capability ID: ${item.id}`);
  if (!item.name.trim() || !item.description.trim()) throw new Error(`Capability ${item.id} needs a name and description.`);
  if (!CAPABILITY_CATEGORIES.includes(item.category)) throw new Error(`Invalid category for ${item.id}.`);
  if (!["implemented", "verified", "planned"].includes(item.status)) throw new Error(`Invalid status for ${item.id}.`);
  if (item.requiresActiveEntitlement && !item.requiresAuthentication) throw new Error(`Paid capability ${item.id} must require authentication.`);
  if (item.status !== "planned" && !item.endpoint) throw new Error(`Implemented capability ${item.id} must declare its endpoint.`);
  if (item.status !== "planned" && (!item.agentId || !item.workflowId || !item.verificationPolicy)) throw new Error(`Implemented capability ${item.id} must declare agent, workflow and verification bindings.`);
  if (item.status === "planned" && item.endpoint) throw new Error(`Planned capability ${item.id} must not advertise an active endpoint.`);
}

for (const item of definitions) validateDefinition(item);

const ids = new Set<string>();
for (const item of definitions) {
  if (ids.has(item.id)) throw new Error(`Duplicate capability ID: ${item.id}`);
  ids.add(item.id);
}

export function listCapabilities(filters: {
  category?: string;
  status?: string;
  search?: string;
} = {}): CapabilityDefinition[] {
  const category = filters.category?.trim().toLowerCase();
  const status = filters.status?.trim().toLowerCase();
  const search = filters.search?.trim().toLowerCase();

  return definitions.filter((item) => {
    if (category && item.category !== category) return false;
    if (status && item.status !== status) return false;
    if (search && !`${item.id} ${item.name} ${item.description}`.toLowerCase().includes(search)) return false;
    return true;
  }).map((item) => ({
    ...item,
    inputModes: [...item.inputModes],
    outputModes: [...item.outputModes],
  }));
}

export function getCapability(id: string): CapabilityDefinition | undefined {
  return definitions.find((item) => item.id === id);
}

export function getCapabilitySummary() {
  const counts = {
    implemented: definitions.filter((item) => item.status === "implemented").length,
    verified: definitions.filter((item) => item.status === "verified").length,
    planned: definitions.filter((item) => item.status === "planned").length,
  };
  return {
    registered: definitions.length,
    ...counts,
    categories: [...CAPABILITY_CATEGORIES],
  };
}
