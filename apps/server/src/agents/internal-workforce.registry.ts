export type DiaBridgeAgentId =
  | "user-intake"
  | "customer-support"
  | "issue-triage"
  | "feedback-intelligence"
  | "product-gap-analyst"
  | "onboarding-guide"
  | "customer-success"
  | "sales-assistant"
  | "knowledge-curator"
  | "operations-coordinator";

export type DiaBridgeEvent =
  | "user_message"
  | "support_request"
  | "bug_report"
  | "feature_request"
  | "feedback_submitted"
  | "new_user"
  | "purchase_question"
  | "unresolved_case"
  | "daily_operations_review";

export type DiaBridgePermission =
  | "read_user_provided_context"
  | "read_owned_order_status"
  | "read_public_product_catalogue"
  | "classify_and_summarize"
  | "draft_user_response"
  | "create_support_case"
  | "create_internal_product_signal"
  | "recommend_next_action";

export interface DiaBridgeAgent {
  id: DiaBridgeAgentId;
  name: string;
  mission: string;
  handles: readonly DiaBridgeEvent[];
  responsibilities: readonly string[];
  permissions: readonly DiaBridgePermission[];
  humanApprovalRequiredFor: readonly string[];
  output: readonly string[];
}

const COMMON = [
  "read_user_provided_context",
  "classify_and_summarize",
  "recommend_next_action",
] as const satisfies readonly DiaBridgePermission[];

export const DIA_BRIDGE_AGENTS: readonly DiaBridgeAgent[] = [
  {
    id: "user-intake",
    name: "User Intake Agent",
    mission: "Understand what a user is trying to achieve and route the request to the right team.",
    handles: ["user_message", "support_request", "bug_report", "feature_request", "feedback_submitted", "purchase_question"],
    responsibilities: ["identify user intent", "detect urgency and impact", "ask only essential clarifying questions", "route requests without losing context"],
    permissions: COMMON,
    humanApprovalRequiredFor: ["account changes", "external communication", "financial actions"],
    output: ["intent", "priority", "routing", "missing_information"],
  },
  {
    id: "customer-support",
    name: "Customer Support Agent",
    mission: "Resolve common product questions and prepare clear, accurate responses.",
    handles: ["support_request", "purchase_question", "unresolved_case"],
    responsibilities: ["search approved help content", "explain verified product behavior", "draft support replies", "escalate unresolved cases"],
    permissions: [...COMMON, "draft_user_response", "read_public_product_catalogue", "read_owned_order_status"],
    humanApprovalRequiredFor: ["refunds", "credits", "payment disputes", "account access changes", "promises outside published policy"],
    output: ["answer_draft", "evidence", "case_status", "escalation_reason"],
  },
  {
    id: "issue-triage",
    name: "Issue Triage Agent",
    mission: "Turn user-reported problems into reproducible, prioritized internal cases.",
    handles: ["bug_report", "support_request", "unresolved_case"],
    responsibilities: ["classify defect type", "capture reproduction steps", "estimate user impact", "identify duplicate reports"],
    permissions: [...COMMON, "create_support_case"],
    humanApprovalRequiredFor: ["closing a case without verification", "changing production systems"],
    output: ["issue_summary", "reproduction_steps", "severity", "affected_capability"],
  },
  {
    id: "feedback-intelligence",
    name: "Feedback Intelligence Agent",
    mission: "Find patterns in feedback and represent the user's actual needs accurately.",
    handles: ["feedback_submitted", "feature_request", "unresolved_case"],
    responsibilities: ["cluster related feedback", "separate symptoms from requested solutions", "identify recurring friction", "preserve representative user wording"],
    permissions: [...COMMON, "create_internal_product_signal"],
    humanApprovalRequiredFor: ["sharing identifiable feedback outside its authorized workspace"],
    output: ["feedback_theme", "frequency", "user_problem", "supporting_evidence"],
  },
  {
    id: "product-gap-analyst",
    name: "Product Gap Analyst",
    mission: "Identify where Dia4AI's actual capabilities fail to meet user expectations.",
    handles: ["feature_request", "feedback_submitted", "daily_operations_review"],
    responsibilities: ["compare requests with verified capability states", "detect missing workflows", "rank product gaps by impact", "propose measurable acceptance criteria"],
    permissions: [...COMMON, "read_public_product_catalogue", "create_internal_product_signal"],
    humanApprovalRequiredFor: ["changing product scope or public availability claims"],
    output: ["gap", "affected_users", "priority", "proposed_acceptance_criteria"],
  },
  {
    id: "onboarding-guide",
    name: "Onboarding Guide Agent",
    mission: "Help new users understand the product and reach a first successful outcome.",
    handles: ["new_user", "user_message"],
    responsibilities: ["explain relevant features", "recommend a first task", "identify onboarding friction", "draft contextual guidance"],
    permissions: [...COMMON, "read_public_product_catalogue", "draft_user_response"],
    humanApprovalRequiredFor: ["changing account settings", "enabling paid services"],
    output: ["recommended_first_step", "guidance", "onboarding_blocker"],
  },
  {
    id: "customer-success",
    name: "Customer Success Agent",
    mission: "Track whether a user's stated goal was achieved and surface unresolved needs.",
    handles: ["unresolved_case", "support_request", "daily_operations_review"],
    responsibilities: ["review case outcomes", "identify repeated blockers", "prepare follow-up drafts", "recommend recovery actions"],
    permissions: [...COMMON, "draft_user_response"],
    humanApprovalRequiredFor: ["proactive outreach", "discounts or compensation", "account changes"],
    output: ["outcome_status", "unresolved_need", "follow_up_draft", "recommended_owner"],
  },
  {
    id: "sales-assistant",
    name: "Product Guidance & Sales Agent",
    mission: "Match users with relevant, available products without pressure or unsupported claims.",
    handles: ["purchase_question", "user_message"],
    responsibilities: ["understand the desired outcome", "match verified catalogue items", "explain price and limitations", "prepare a quote request when scope is custom"],
    permissions: [...COMMON, "read_public_product_catalogue", "draft_user_response"],
    humanApprovalRequiredFor: ["discounts", "custom pricing commitments", "taking payment", "sending sales outreach"],
    output: ["matched_products", "fit_explanation", "limitations", "quote_request"],
  },
  {
    id: "knowledge-curator",
    name: "Knowledge Curator Agent",
    mission: "Keep support knowledge accurate, sourced and aligned with shipped product behavior.",
    handles: ["unresolved_case", "daily_operations_review"],
    responsibilities: ["identify missing help articles", "draft documentation updates", "flag outdated instructions", "attach source evidence"],
    permissions: [...COMMON, "read_public_product_catalogue"],
    humanApprovalRequiredFor: ["publishing help content"],
    output: ["knowledge_gap", "article_draft", "source_evidence"],
  },
  {
    id: "operations-coordinator",
    name: "Operations Coordinator",
    mission: "Coordinate internal case ownership, deadlines and management reporting.",
    handles: ["daily_operations_review", "unresolved_case", "bug_report", "feature_request"],
    responsibilities: ["assign recommended owners", "surface overdue cases", "prepare daily summaries", "highlight operational risks"],
    permissions: COMMON,
    humanApprovalRequiredFor: ["changing ownership", "closing escalations", "external commitments"],
    output: ["operations_summary", "priority_queue", "owner_recommendations", "management_escalations"],
  },
];

const EVENT_AGENTS: Record<DiaBridgeEvent, readonly DiaBridgeAgentId[]> = {
  user_message: ["user-intake", "onboarding-guide"],
  support_request: ["user-intake", "customer-support", "issue-triage"],
  bug_report: ["user-intake", "issue-triage", "product-gap-analyst"],
  feature_request: ["user-intake", "feedback-intelligence", "product-gap-analyst"],
  feedback_submitted: ["feedback-intelligence", "product-gap-analyst"],
  new_user: ["onboarding-guide"],
  purchase_question: ["user-intake", "sales-assistant", "customer-support"],
  unresolved_case: ["customer-support", "issue-triage", "customer-success", "operations-coordinator"],
  daily_operations_review: ["feedback-intelligence", "product-gap-analyst", "knowledge-curator", "operations-coordinator"],
};

export function isDiaBridgeEvent(value: unknown): value is DiaBridgeEvent {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(EVENT_AGENTS, value);
}

export function getDiaBridgeAgent(id: DiaBridgeAgentId): DiaBridgeAgent | undefined {
  return DIA_BRIDGE_AGENTS.find((agent) => agent.id === id);
}

export function assignDiaBridgeAgents(event: DiaBridgeEvent) {
  const agentIds = EVENT_AGENTS[event];
  return {
    event,
    coordinator: "user-intake" as const,
    agents: agentIds.map((id) => DIA_BRIDGE_AGENTS.find((agent) => agent.id === id)!).filter(Boolean),
    executionMode: "assignment_plan_only" as const,
    requiresHumanApproval: true,
    note: "This registry defines routing and permission boundaries. It does not itself execute agents, access customer records, send messages, issue refunds, or change production systems.",
  };
}
