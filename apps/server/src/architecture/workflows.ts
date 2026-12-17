import { getAgent } from "./agents";
import { getTool } from "./tools";

export type WorkflowStep = {
  index: number;
  kind: "agent" | "tool" | "verification" | "approval";
  targetId: string;
};

export type WorkflowDefinition = {
  id: string;
  name: string;
  version: string;
  capabilityId: string;
  steps: readonly WorkflowStep[];
  maxDurationMs: number;
};

const workflows: readonly WorkflowDefinition[] = [
  {
    id: "workflow.book.production.v1",
    name: "Book production",
    version: "1.0.0",
    capabilityId: "IIA-0012",
    maxDurationMs: 120000,
    steps: [
      { index: 0, kind: "approval", targetId: "approval.user_confirmation" },
      { index: 1, kind: "agent", targetId: "agent.book" },
      { index: 2, kind: "tool", targetId: "tool.gemini.book" },
      { index: 3, kind: "verification", targetId: "verification.non_empty_text" },
    ],
  },
  {
    id: "workflow.dia.conversation.v1",
    name: "Dia conversation",
    version: "1.0.0",
    capabilityId: "IIA-0001",
    maxDurationMs: 60000,
    steps: [
      { index: 0, kind: "agent", targetId: "agent.dia" },
      { index: 1, kind: "tool", targetId: "tool.gemini.text" },
      { index: 2, kind: "verification", targetId: "verification.non_empty_text" },
    ],
  },
  {
    id: "workflow.marketplace.listing.v1",
    name: "Marketplace listing draft",
    version: "1.0.0",
    capabilityId: "IIA-0021",
    maxDurationMs: 60000,
    steps: [
      { index: 0, kind: "agent", targetId: "agent.marketplace" },
      { index: 1, kind: "tool", targetId: "tool.gemini.text" },
      { index: 2, kind: "verification", targetId: "verification.non_empty_text" },
    ],
  },
];

function validateWorkflow(workflow: WorkflowDefinition) {
  if (!workflow.id || !workflow.capabilityId || workflow.steps.length === 0) throw new Error("Invalid workflow definition.");
  const steps = [...workflow.steps].sort((a, b) => a.index - b.index);
  let activeAgent: ReturnType<typeof getAgent> = undefined;
  steps.forEach((step, position) => {
    if (step.index !== position || !step.targetId) throw new Error(`Workflow ${workflow.id} has invalid step ordering.`);
    if (step.kind === "approval" && step.targetId !== "approval.user_confirmation") {
      throw new Error(`Unknown approval gate ${step.targetId}.`);
    }
    if (step.kind === "agent") {
      activeAgent = getAgent(step.targetId);
      if (!activeAgent) throw new Error(`Unknown agent ${step.targetId}.`);
    }
    if (step.kind === "tool") {
      const tool = getTool(step.targetId);
      if (!tool) throw new Error(`Unknown tool ${step.targetId}.`);
      if (!activeAgent || !activeAgent.allowedToolIds.includes(tool.id)) {
        throw new Error(`Agent is not authorized to use tool ${step.targetId} in workflow ${workflow.id}.`);
      }
    }
    if (step.kind === "verification" && step.targetId !== "verification.non_empty_text") {
      throw new Error(`Unknown verification policy ${step.targetId}.`);
    }
  });
}

workflows.forEach(validateWorkflow);

export function getWorkflow(id: string) {
  return workflows.find((workflow) => workflow.id === id);
}

export function getWorkflowForCapability(capabilityId: string) {
  return workflows.find((workflow) => workflow.capabilityId === capabilityId);
}

export function listWorkflows() {
  return workflows.map((workflow) => ({ ...workflow, steps: workflow.steps.map((step) => ({ ...step })) }));
}
