export type AgentDefinition = {
  id: string;
  name: string;
  version: string;
  description: string;
  allowedToolIds: readonly string[];
  maxSteps: number;
  timeoutMs: number;
  approvalRequired: boolean;
};

const agents: readonly AgentDefinition[] = [
  {
    id: "agent.book",
    name: "IIA Book Production Agent",
    version: "1.0.0",
    description: "Produces a bounded short-form manuscript draft using Gemini; full-length chapter-by-chapter production remains planned.",
    allowedToolIds: ["tool.gemini.book"],
    maxSteps: 1,
    timeoutMs: 45000,
    approvalRequired: true,
  },
  {
    id: "agent.dia",
    name: "Dia Conversational Agent",
    version: "1.0.0",
    description: "Routes conversational work through the shared Gemini service.",
    allowedToolIds: ["tool.gemini.text"],
    maxSteps: 1,
    timeoutMs: 45000,
    approvalRequired: false,
  },
  {
    id: "agent.marketplace",
    name: "Dia Marketplace Listing Writer",
    version: "1.0.0",
    description: "Drafts marketplace listing text from seller-supplied facts for the seller's review; never publishes, prices or contacts buyers.",
    allowedToolIds: ["tool.gemini.text"],
    maxSteps: 1,
    timeoutMs: 45000,
    approvalRequired: false,
  },
];

function validateAgent(agent: AgentDefinition) {
  if (!agent.id || !agent.name || !agent.version) throw new Error("Invalid agent definition.");
  if (agent.maxSteps < 1 || agent.timeoutMs < 1000) throw new Error(`Invalid execution limits for ${agent.id}.`);
}

agents.forEach(validateAgent);

export function getAgent(id: string) {
  return agents.find((agent) => agent.id === id);
}

export function listAgents() {
  return agents.map((agent) => ({ ...agent, allowedToolIds: [...agent.allowedToolIds] }));
}
