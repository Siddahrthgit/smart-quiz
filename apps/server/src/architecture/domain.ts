export type JobStatus =
  | "created"
  | "queued"
  | "running"
  | "waiting_approval"
  | "retrying"
  | "completed"
  | "failed"
  | "cancelled"
  | "refunded";

export type PaymentStatus =
  | "creating"
  | "pending"
  | "completed"
  | "failed"
  | "verification_failed"
  | "reversed";

export type EntitlementStatus = "inactive" | "active" | "expired" | "suspended";

export type MembershipRole = "owner" | "admin" | "member" | "viewer";

export interface JobRecord {
  id: string;
  userId: string;
  workspaceId: string;
  projectId?: string;
  capabilityId: string;
  status: JobStatus;
  inputRef?: string;
  outputArtifactId?: string;
  attempt: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  failureCode?: string;
  failureMessage?: string;
  correlationId: string;
}

export interface JobStepRecord {
  id: string;
  jobId: string;
  stepIndex: number;
  kind: "agent" | "tool" | "verification" | "approval";
  targetId: string;
  status: JobStatus;
  inputRef?: string;
  outputRef?: string;
  attempt: number;
  createdAt: string;
  updatedAt: string;
}

export interface EntitlementRecord {
  id: string;
  userId: string;
  workspaceId?: string;
  planKey: string;
  capabilityId?: string;
  status: EntitlementStatus;
  startsAt: string;
  expiresAt?: string;
  sourcePaymentId?: string;
  demo?: boolean;
  demoConsumedAt?: string;
}

export interface UsageEvent {
  id: string;
  userId: string;
  workspaceId?: string;
  jobId?: string;
  capabilityId: string;
  units: number;
  unitType: "job" | "token" | "minute" | "file" | "demo";
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  actorUserId?: string;
  workspaceId?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  outcome: "success" | "denied" | "failure";
  correlationId: string;
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
}
