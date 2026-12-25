export type DiaAgentId =
  | "dia.conversational"
  | "dia.search"
  | "dia.detective"
  | "dia.reasoning"
  | "dia.research"
  | "dia.learning"
  | "dia.creative"
  | "dia.technical"
  | "dia.planning-execution"
  | "dia.memory-coordination";

export type DiaAgentStatus = "planned" | "foundation";

export type DiaPermissionLevel = "P0_PUBLIC_READ" | "P1_SCOPED_READ" | "P2_DRAFT_RECOMMEND" | "P3_MUTATE_WITH_APPROVAL" | "P4_HIGH_IMPACT_APPROVAL";

export interface DiaAgentDefinition {
  id: DiaAgentId;
  name: string;
  version: string;
  status: DiaAgentStatus;
  description: string;
  responsibilities: readonly string[];
  defaultPermission: DiaPermissionLevel;
  requiresHumanApprovalFor: readonly DiaPermissionLevel[];
  allowedToolIds: readonly string[];
  maxSteps: number;
  timeoutMs: number;
}

const HIGH_IMPACT: readonly DiaPermissionLevel[] = ["P3_MUTATE_WITH_APPROVAL", "P4_HIGH_IMPACT_APPROVAL"];
const FOUNDATION: DiaAgentStatus = "foundation";
const PLANNED: DiaAgentStatus = "planned";

/**
 * Canonical Dia Universal Intelligence agent catalogue.
 *
 * "foundation" means the role is represented in this registry; it does not
 * imply that a complete autonomous agent or its integrations are deployed.
 * Tool access stays empty until each tool has a server-side permission contract.
 */
const agents: readonly DiaAgentDefinition[] = [
  {
    id: "dia.conversational",
    name: "Conversational Agent",
    version: "1.0.0",
    status: FOUNDATION,
    description: "Understands user language, intent, constraints and context, then communicates progress and outcomes.",
    responsibilities: ["intent classification", "essential clarification", "user-facing explanations", "outcome reporting"],
    defaultPermission: "P2_DRAFT_RECOMMEND",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 4,
    timeoutMs: 45000,
  },
  {
    id: "dia.search",
    name: "Search Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Retrieves information from approved public sources and explicitly authorised connected collections.",
    responsibilities: ["source discovery", "retrieval", "source attribution", "coverage and freshness checks"],
    defaultPermission: "P0_PUBLIC_READ",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 8,
    timeoutMs: 60000,
  },
  {
    id: "dia.detective",
    name: "Detective Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Investigates problems and events by correlating evidence and separating facts, hypotheses and unknowns.",
    responsibilities: ["event timelines", "anomaly investigation", "evidence correlation", "contradiction detection"],
    defaultPermission: "P1_SCOPED_READ",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 8,
    timeoutMs: 60000,
  },
  {
    id: "dia.reasoning",
    name: "Reasoning Agent",
    version: "1.0.0",
    status: FOUNDATION,
    description: "Decomposes problems, tests assumptions and evaluates possible approaches.",
    responsibilities: ["problem decomposition", "assumption checks", "option evaluation", "uncertainty assessment"],
    defaultPermission: "P2_DRAFT_RECOMMEND",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 6,
    timeoutMs: 60000,
  },
  {
    id: "dia.research",
    name: "Research Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Conducts structured, evidence-based research and prepares traceable reports.",
    responsibilities: ["research planning", "source comparison", "evidence synthesis", "report preparation"],
    defaultPermission: "P0_PUBLIC_READ",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 10,
    timeoutMs: 90000,
  },
  {
    id: "dia.learning",
    name: "Learning Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Teaches concepts, creates practice and adapts explanations to demonstrated understanding.",
    responsibilities: ["lesson design", "practice generation", "feedback", "learning progress summaries"],
    defaultPermission: "P2_DRAFT_RECOMMEND",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 6,
    timeoutMs: 60000,
  },
  {
    id: "dia.creative",
    name: "Creative Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Develops original concepts, designs, content and creative solutions.",
    responsibilities: ["ideation", "drafting", "design briefs", "creative alternatives"],
    defaultPermission: "P2_DRAFT_RECOMMEND",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 6,
    timeoutMs: 60000,
  },
  {
    id: "dia.technical",
    name: "Technical Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Supports engineering, software, calculations and technical documentation within validated competence limits.",
    responsibilities: ["technical analysis", "code and calculation proposals", "debugging support", "technical documentation"],
    defaultPermission: "P2_DRAFT_RECOMMEND",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 8,
    timeoutMs: 90000,
  },
  {
    id: "dia.planning-execution",
    name: "Planning & Execution Agent",
    version: "1.0.0",
    status: PLANNED,
    description: "Turns approved decisions into plans, coordinates permitted tools and tracks task outcomes.",
    responsibilities: ["task planning", "dependency coordination", "approval collection", "execution tracking"],
    defaultPermission: "P2_DRAFT_RECOMMEND",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 10,
    timeoutMs: 90000,
  },
  {
    id: "dia.memory-coordination",
    name: "Memory & Coordination Agent",
    version: "1.0.0",
    status: FOUNDATION,
    description: "Coordinates agent handoffs and retrieves only authorised, relevant context with provenance.",
    responsibilities: ["scoped context retrieval", "agent handoffs", "provenance tracking", "continuity summaries"],
    defaultPermission: "P1_SCOPED_READ",
    requiresHumanApprovalFor: HIGH_IMPACT,
    allowedToolIds: [],
    maxSteps: 8,
    timeoutMs: 60000,
  },
];

function validateAgent(agent: DiaAgentDefinition): void {
  if (!agent.id || !agent.name || !agent.version) throw new Error("Invalid Dia agent identity.");
  if (agent.maxSteps < 1 || agent.timeoutMs < 1000) throw new Error(`Invalid execution limits for ${agent.id}.`);
  if (agent.allowedToolIds.length > 0) {
    throw new Error(`Agent ${agent.id} cannot be granted tools before tool-level authorization is implemented.`);
  }
}

agents.forEach(validateAgent);

if (agents.length !== 10 || new Set(agents.map((agent) => agent.id)).size !== 10) {
  throw new Error("Dia Universal Intelligence must contain exactly ten unique canonical agents.");
}

export function getAgent(id: string): DiaAgentDefinition | undefined {
  const agent = agents.find((candidate) => candidate.id === id);
  return agent ? { ...agent, responsibilities: [...agent.responsibilities], requiresHumanApprovalFor: [...agent.requiresHumanApprovalFor], allowedToolIds: [...agent.allowedToolIds] } : undefined;
}

export function listAgents(): DiaAgentDefinition[] {
  return agents.map((agent) => ({
    ...agent,
    responsibilities: [...agent.responsibilities],
    requiresHumanApprovalFor: [...agent.requiresHumanApprovalFor],
    allowedToolIds: [...agent.allowedToolIds],
  }));
}

export function getAgentCount(): number {
  return agents.length;
}
