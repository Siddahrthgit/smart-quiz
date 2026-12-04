export type IiaRoleId =
  | "dia-chief-intelligence"
  | "system-auditor"
  | "software-engineer"
  | "devops-engineer"
  | "security-engineer"
  | "qa-engineer"
  | "database-engineer"
  | "release-manager"
  | "agent-researcher"
  | "agent-architect";

export type IiaTaskType =
  | "general"
  | "audit"
  | "backend"
  | "frontend"
  | "ci"
  | "deployment"
  | "security"
  | "database"
  | "testing"
  | "release"
  | "agent-research";

export type IiaPermission =
  | "inspect"
  | "diagnose"
  | "propose_changes"
  | "edit_branch"
  | "run_tests"
  | "create_pull_request"
  | "merge"
  | "production_deploy"
  | "database_migration"
  | "manage_secrets";

export interface IiaRole {
  id: IiaRoleId;
  name: string;
  mission: string;
  responsibilities: readonly string[];
  permissions: readonly IiaPermission[];
  requiresHumanApprovalFor: readonly IiaPermission[];
}

const READ_ONLY: readonly IiaPermission[] = ["inspect", "diagnose"];
const IMPLEMENTATION: readonly IiaPermission[] = [
  ...READ_ONLY, "propose_changes", "edit_branch", "run_tests", "create_pull_request",
];

export const IIA_ROLES: readonly IiaRole[] = [
  {
    id: "dia-chief-intelligence",
    name: "Dia — Chief Intelligence Officer",
    mission: "Coordinate requests, delegate specialist work, track dependencies, and report evidence-backed outcomes.",
    responsibilities: ["classify requests", "assign specialist roles", "coordinate dependencies", "summarize verified results"],
    permissions: READ_ONLY,
    requiresHumanApprovalFor: ["merge", "production_deploy", "database_migration", "manage_secrets"],
  },
  {
    id: "system-auditor",
    name: "System Auditor",
    mission: "Inspect the system and identify root causes, risks, and prioritized defects.",
    responsibilities: ["architecture inspection", "root-cause analysis", "defect prioritization", "evidence collection"],
    permissions: READ_ONLY,
    requiresHumanApprovalFor: [],
  },
  {
    id: "software-engineer",
    name: "Software Engineer",
    mission: "Implement scoped frontend and backend fixes without bypassing project conventions.",
    responsibilities: ["frontend changes", "backend changes", "API contracts", "code review"],
    permissions: IMPLEMENTATION,
    requiresHumanApprovalFor: ["merge", "production_deploy", "database_migration", "manage_secrets"],
  },
  {
    id: "devops-engineer",
    name: "DevOps & CI/CD Engineer",
    mission: "Maintain reproducible builds, CI workflows, containers, reverse proxy, and deployment automation.",
    responsibilities: ["CI diagnosis", "Docker configuration", "deployment workflow", "health checks and observability"],
    permissions: IMPLEMENTATION,
    requiresHumanApprovalFor: ["merge", "production_deploy", "manage_secrets"],
  },
  {
    id: "security-engineer",
    name: "Security Engineer",
    mission: "Review identity, access control, secrets handling, dependencies, and security-sensitive changes.",
    responsibilities: ["authentication and authorization review", "secret-handling review", "dependency risk review", "security testing"],
    permissions: [...READ_ONLY, "run_tests", "propose_changes"],
    requiresHumanApprovalFor: ["merge", "production_deploy", "database_migration", "manage_secrets"],
  },
  {
    id: "qa-engineer",
    name: "QA & Testing Engineer",
    mission: "Independently reproduce defects and verify fixes without approving its own implementation.",
    responsibilities: ["unit tests", "integration tests", "regression tests", "acceptance evidence"],
    permissions: [...READ_ONLY, "run_tests", "propose_changes"],
    requiresHumanApprovalFor: [],
  },
  {
    id: "database-engineer",
    name: "Database Engineer",
    mission: "Protect data integrity and design tested migrations, backups, and recovery procedures.",
    responsibilities: ["schema review", "migration design", "backup and restore tests", "query and integrity checks"],
    permissions: [...READ_ONLY, "propose_changes", "edit_branch", "run_tests"],
    requiresHumanApprovalFor: ["database_migration", "merge", "production_deploy", "manage_secrets"],
  },
  {
    id: "release-manager",
    name: "Release Manager",
    mission: "Check release evidence, policy gates, rollback readiness, and production verification.",
    responsibilities: ["release checklist", "CI status review", "rollback readiness", "post-deploy verification"],
    permissions: READ_ONLY,
    requiresHumanApprovalFor: ["merge", "production_deploy", "database_migration", "manage_secrets"],
  },
  {
    id: "agent-researcher",
    name: "AI Agent Researcher",
    mission: "Investigate real-world tasks, user pain points, workflows, tools, model capabilities and evidence-backed opportunities for new specialist agents.",
    responsibilities: ["discover unmet needs", "research market and competing solutions", "identify reliable source evidence", "map tasks and workflows", "estimate feasibility and operating costs"],
    permissions: READ_ONLY,
    requiresHumanApprovalFor: [],
  },
  {
    id: "agent-architect",
    name: "AI Agent Architect",
    mission: "Translate validated research into a safe, testable specialist-agent specification and staged implementation plan.",
    responsibilities: ["define agent mission and boundaries", "specify model and tool requirements", "design inputs and outputs", "define quality benchmarks", "identify safety, privacy and cost controls"],
    permissions: READ_ONLY,
    requiresHumanApprovalFor: ["merge", "production_deploy", "database_migration", "manage_secrets"],
  },
];

const TASK_ROLES: Record<IiaTaskType, readonly IiaRoleId[]> = {
  general: ["dia-chief-intelligence", "system-auditor", "software-engineer", "qa-engineer"],
  audit: ["system-auditor", "security-engineer", "qa-engineer"],
  backend: ["system-auditor", "software-engineer", "qa-engineer", "security-engineer"],
  frontend: ["system-auditor", "software-engineer", "qa-engineer"],
  ci: ["devops-engineer", "system-auditor", "qa-engineer", "release-manager"],
  deployment: ["devops-engineer", "security-engineer", "qa-engineer", "release-manager"],
  security: ["security-engineer", "system-auditor", "qa-engineer"],
  database: ["database-engineer", "security-engineer", "qa-engineer", "release-manager"],
  testing: ["qa-engineer", "system-auditor", "software-engineer"],
  release: ["release-manager", "devops-engineer", "security-engineer", "qa-engineer"],
  "agent-research": ["agent-researcher", "agent-architect", "qa-engineer"],
};

const TASK_TYPES = new Set<IiaTaskType>(Object.keys(TASK_ROLES) as IiaTaskType[]);

export function isIiaTaskType(value: unknown): value is IiaTaskType {
  return typeof value === "string" && TASK_TYPES.has(value as IiaTaskType);
}

export function getIiaRole(id: IiaRoleId): IiaRole | undefined {
  return IIA_ROLES.find((role) => role.id === id);
}

export function assignIiaRoles(taskType: IiaTaskType) {
  const roleIds = TASK_ROLES[taskType];
  return {
    taskType,
    coordinator: "dia-chief-intelligence" as const,
    roles: roleIds.map((id) => IIA_ROLES.find((role) => role.id === id)!).filter(Boolean),
    approvalRequired: ["merge", "production_deploy", "database_migration", "manage_secrets"] as const,
    executionMode: "assignment_plan_only" as const,
    note: "Role assignment creates a work plan only. It does not execute tools, change code, merge, migrate, or deploy.",
  };
}

export function canRolePerform(id: IiaRoleId, permission: IiaPermission): boolean {
  const role = getIiaRole(id);
  return Boolean(role?.permissions.includes(permission));
}

export function requiresHumanApproval(permission: IiaPermission): boolean {
  return ["merge", "production_deploy", "database_migration", "manage_secrets"].includes(permission);
}
