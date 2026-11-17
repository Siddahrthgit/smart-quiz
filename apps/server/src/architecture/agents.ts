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
    description: "Produces structured books from a bounded specification using Gemini and controlled chapter limits.",
    allowedToolIds: ["tool.gemini.text"],
    maxSteps: 8,
    timeoutMs: 120000,
    approvalRequired: false,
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
