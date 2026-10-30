export const IIA_CAPABILITY_TARGET = 1000 as const;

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
 * placeholders. Add an entry only when its route/handler exists. Change
 * status to "verified" only after its automated acceptance tests pass.
 */
const definitions: CapabilityDefinition[] = [
  {
    id: "IIA-0001",
    name: "General AI conversation",
    description: "Send a message to Dia and receive a Gemini-generated response.",
    category: "conversation",
    status: "implemented",
    endpoint: "POST /api/dia",
    inputModes: ["text"],
    outputModes: ["text", "grounded-sources"],
    requiresAuthentication: false,
    humanApproval: false,
  },
];

function validateDefinition(item: CapabilityDefinition): void {
  if (!/^IIA-\d{4}$/.test(item.id)) throw new Error(`Invalid capability ID: ${item.id}`);
  if (!item.name.trim() || !item.description.trim()) throw new Error(`Capability ${item.id} needs a name and description.`);
  if (!CAPABILITY_CATEGORIES.includes(item.category)) throw new Error(`Invalid category for ${item.id}.`);
  if (!["implemented", "verified", "planned"].includes(item.status)) throw new Error(`Invalid status for ${item.id}.`);
  if (item.status !== "planned" && !item.endpoint) throw new Error(`Implemented capability ${item.id} must declare its endpoint.`);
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
    target: IIA_CAPABILITY_TARGET,
    registered: definitions.length,
    ...counts,
    remainingToRegister: IIA_CAPABILITY_TARGET - definitions.length,
    categories: [...CAPABILITY_CATEGORIES],
  };
}
