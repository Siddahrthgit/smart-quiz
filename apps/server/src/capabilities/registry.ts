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
  humanApproval: boolean;
}

/**
 * Registry entries describe real application capabilities, not marketing
 * placeholders. Planned entries are visible as a roadmap only; they must not
 * be presented as usable tools. Change status to implemented only after the
 * route/handler exists, and to verified only after acceptance tests pass.
 */
const definitions: CapabilityDefinition[] = [
  {
    id: "IIA-0001",
    name: "General AI conversation",
    description: "Send an authenticated message to Dia and receive a Gemini-generated response.",
    category: "conversation",
    status: "implemented",
    endpoint: "POST /api/dia",
    inputModes: ["text"],
    outputModes: ["text", "grounded-sources"],
    requiresAuthentication: true,
    humanApproval: false,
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
    humanApproval: true,
  },
  {
    id: "IIA-0012",
    name: "Cross-space project management",
    description: "Create, list, update and archive projects in Business, Learn and Workplace within workspaces the user can access.",
    category: "productivity",
    status: "verified",
    endpoint: "GET|POST /api/projects; PATCH /api/projects/:id",
    inputModes: ["text", "project-metadata"],
    outputModes: ["project", "project-list"],
    requiresAuthentication: true,
    humanApproval: false,
  },
  {
    id: "IIA-0013",
    name: "Persistent Dia conversations",
    description: "Create, restore, continue and delete owner-scoped Dia conversations, with optional project context.",
    category: "conversation",
    status: "verified",
    endpoint: "GET|POST /api/conversations; POST /api/conversations/:id/turn; DELETE /api/conversations/:id",
    inputModes: ["text", "project-context"],
    outputModes: ["text", "grounded-sources", "conversation-history"],
    requiresAuthentication: true,
    humanApproval: false,
  },
  {
    id: "IIA-0014",
    name: "Business spreadsheet workspace",
    description: "Create, retrieve, update, duplicate, rename, version, restore and delete spreadsheets according to workspace roles.",
    category: "business",
    status: "verified",
    endpoint: "GET|POST /api/spreadsheets; PATCH /api/spreadsheets/:spreadsheetId",
    inputModes: ["spreadsheet", "tabular-data"],
    outputModes: ["spreadsheet", "spreadsheet-versions", "csv-export"],
    requiresAuthentication: true,
    humanApproval: false,
  },
  {
    id: "IIA-0015",
    name: "Workspace membership and role management",
    description: "List workspace members and let owners add or remove existing IIA accounts with editor or viewer permissions.",
    category: "productivity",
    status: "implemented",
    endpoint: "GET /api/workspaces/:workspaceId/members; POST|DELETE /api/workspaces/:workspaceId/members",
    inputModes: ["account-email", "workspace-role"],
    outputModes: ["workspace-members", "access-control"],
    requiresAuthentication: true,
    humanApproval: true,
  },
  {
    id: "IIA-0016",
    name: "Joined workspace discovery and selection",
    description: "List the authenticated user's workspaces and select a workspace to scope Business, Learn and Workplace projects.",
    category: "productivity",
    status: "implemented",
    endpoint: "GET /api/workspaces; GET /api/projects?space=&workspaceId=",
    inputModes: ["authenticated-account", "workspace-selection"],
    outputModes: ["workspace-list", "scoped-project-list"],
    requiresAuthentication: true,
    humanApproval: false,
  },
  {
    id: "IIA-0017",
    name: "Shared spreadsheet role enforcement",
    description: "Allow workspace members to read shared spreadsheets, editors to update and restore versions, and workspace owners to delete.",
    category: "business",
    status: "implemented",
    endpoint: "GET|POST /api/spreadsheets; PATCH /api/spreadsheets/:spreadsheetId; POST /api/spreadsheets/:spreadsheetId/restore; DELETE /api/spreadsheets/:spreadsheetId",
    inputModes: ["spreadsheet", "workspace-role"],
    outputModes: ["shared-spreadsheet", "version-history"],
    requiresAuthentication: true,
    humanApproval: true,
  },
  {
    id: "IIA-0018",
    name: "Workspace inventory management",
    description: "Create, list, update and delete business inventory items with workspace membership and role enforcement.",
    category: "business",
    status: "implemented",
    endpoint: "GET|POST /api/inventory; PATCH|DELETE /api/inventory/:id",
    inputModes: ["inventory-item", "workspace-role"],
    outputModes: ["inventory", "inventory-item"],
    requiresAuthentication: true,
    humanApproval: true,
  },
];

function validateDefinition(item: CapabilityDefinition): void {
  if (!/^IIA-\d{4}$/.test(item.id)) throw new Error(`Invalid capability ID: ${item.id}`);
  if (!item.name.trim() || !item.description.trim()) throw new Error(`Capability ${item.id} needs a name and description.`);
  if (!CAPABILITY_CATEGORIES.includes(item.category)) throw new Error(`Invalid category for ${item.id}.`);
  if (!["implemented", "verified", "planned"].includes(item.status)) throw new Error(`Invalid status for ${item.id}.`);
  if (item.status !== "planned" && !item.endpoint) throw new Error(`Implemented capability ${item.id} must declare its endpoint.`);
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
