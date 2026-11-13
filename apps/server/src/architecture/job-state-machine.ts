import type { JobStatus } from "./domain";

const transitions: Record<JobStatus, readonly JobStatus[]> = {
  created: ["queued", "cancelled"],
  queued: ["running", "cancelled"],
  running: ["waiting_approval", "retrying", "completed", "failed", "cancelled"],
  waiting_approval: ["running", "completed", "cancelled"],
  retrying: ["running", "failed", "cancelled"],
  completed: ["refunded"],
  failed: ["retrying"],
  cancelled: [],
  refunded: [],
};

export class InvalidJobTransitionError extends Error {
  constructor(public readonly from: JobStatus, public readonly to: JobStatus) {
    super(`Invalid job transition: ${from} -> ${to}`);
    this.name = "InvalidJobTransitionError";
  }
}

export function canTransitionJob(from: JobStatus, to: JobStatus): boolean {
  return transitions[from].includes(to);
}

export function transitionJob(from: JobStatus, to: JobStatus): JobStatus {
  if (!canTransitionJob(from, to)) throw new InvalidJobTransitionError(from, to);
  return to;
}

export function getAllowedJobTransitions(from: JobStatus): JobStatus[] {
  return [...transitions[from]];
}
