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
      { index: 0, kind: "agent", targetId: "agent.book" },
      { index: 1, kind: "tool", targetId: "tool.gemini.book" },
      { index: 2, kind: "verification", targetId: "verification.non_empty_text" },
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
];

function validateWorkflow(workflow: WorkflowDefinition) {
  if (!workflow.id || !workflow.capabilityId || workflow.steps.length === 0) throw new Error("Invalid workflow definition.");
  for (const step of workflow.steps) {
    if (step.kind === "agent" && !getAgent(step.targetId)) throw new Error(`Unknown agent ${step.targetId}.`);
    if (step.kind === "tool" && !getTool(step.targetId)) throw new Error(`Unknown tool ${step.targetId}.`);
  }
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
