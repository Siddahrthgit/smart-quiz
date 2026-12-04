export const SPECIALIST_AGENT_CATEGORIES = [
  "drawing",
  "writing",
  "marketing",
  "coding",
  "graphic-design",
  "video-audio",
  "education",
  "business",
  "finance",
  "data",
  "research",
  "engineering",
  "productivity",
  "automation",
] as const;

export type SpecialistAgentCategory = (typeof SPECIALIST_AGENT_CATEGORIES)[number];
export type SpecialistAgentStatus = "implemented" | "verified" | "planned";
export type SpecialistModelProfile =
  | "fast-text"
  | "reasoning-text"
  | "writing"
  | "code"
  | "document"
  | "multimodal"
  | "image-generation"
  | "audio-video";

export interface SpecialistAgentDefinition {
  id: string;
  slug: string;
  name: string;
  category: SpecialistAgentCategory;
  mission: string;
  modelProfile: SpecialistModelProfile;
  modelRouting: "shared-gemini-default" | "specialist-routing-planned";
  status: SpecialistAgentStatus;
  capabilityIds: readonly string[];
  inputModes: readonly string[];
  outputModes: readonly string[];
  allowedToolIds: readonly string[];
  requiresAuthentication: boolean;
  requiresActiveEntitlement: boolean;
  humanReview: boolean;
}

/**
 * Dia4AI's specialist-agent catalogue.
 *
 * A catalogue entry is not proof that an agent can execute its advertised
 * work. Planned agents must remain non-purchasable/non-executable until a
 * real handler, model route, tools, authorization, usage controls and tests
 * exist. "Implemented" means a matching capability exists; "verified" is
 * reserved for agents that pass their own acceptance suite.
 *
 * Model profiles describe task requirements, not a promise that a dedicated
 * Gemini model has already been configured. The current provider policy is
 * Gemini-only; model routing remains server-side.
 */
const definitions: SpecialistAgentDefinition[] = [
  {
    id: "agent.dia", slug: "dia-assistant", name: "Dia Assistant",
    category: "productivity",
    mission: "Understand user goals and provide general conversational assistance through the shared Gemini service.",
    modelProfile: "reasoning-text", modelRouting: "shared-gemini-default",
    status: "implemented", capabilityIds: ["IIA-0001"],
    inputModes: ["text"], outputModes: ["text", "grounded-sources"],
    allowedToolIds: ["tool.gemini.text"],
    requiresAuthentication: false, requiresActiveEntitlement: false, humanReview: false,
  },
  {
    id: "agent.book", slug: "book-writer", name: "Book Writing Agent",
    category: "writing",
    mission: "Produce bounded short-form manuscript drafts from a structured book brief.",
    modelProfile: "writing", modelRouting: "shared-gemini-default",
    status: "implemented", capabilityIds: ["IIA-0012"],
    inputModes: ["text", "book-spec"], outputModes: ["markdown", "book-manuscript"],
    allowedToolIds: ["tool.gemini.book"],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.engineering", slug: "civil-engineering", name: "Civil Engineering Agent",
    category: "engineering",
    mission: "Draft bounded BOQ, quantity-analysis, QA/QC and construction-report outputs from user-supplied project evidence.",
    modelProfile: "reasoning-text", modelRouting: "shared-gemini-default",
    status: "implemented", capabilityIds: ["IIA-0013", "IIA-0014", "IIA-0015"],
    inputModes: ["text", "boq", "quantity-data", "qa-records", "specification", "project-context"],
    outputModes: ["boq", "quantity-analysis", "qa-report", "method-statement", "progress-report", "review-flags"],
    allowedToolIds: ["tool.gemini.text"],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Drawing and technical-design specialists
  {
    id: "agent.cad-drawing", slug: "cad-drawing", name: "CAD Drawing Agent",
    category: "drawing", mission: "Create and revise technical CAD drawing deliverables from dimensioned briefs and reference files.",
    modelProfile: "multimodal", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "image", "pdf", "dwg", "dxf"],
    outputModes: ["dxf", "dwg", "pdf"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.bim", slug: "bim-modeling", name: "BIM Modeling Agent",
    category: "drawing", mission: "Assist with BIM model planning, model QA, schedules and supported Revit workflows.",
    modelProfile: "multimodal", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "pdf", "ifc", "rvt", "images"],
    outputModes: ["bim-review", "schedules", "model-qa-report"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.structural-drawing", slug: "structural-drawing", name: "Structural Drawing Agent",
    category: "drawing", mission: "Prepare reviewable structural drawing drafts and reinforcement-detailing schedules from approved design inputs.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "pdf", "dwg", "design-data"],
    outputModes: ["drawing-brief", "detail-schedule", "review-report"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.civil-design", slug: "civil-infrastructure-design", name: "Civil Infrastructure Drawing Agent",
    category: "drawing", mission: "Assist with road, drainage, grading and infrastructure drawing packages using supplied standards and survey data.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "pdf", "dwg", "survey-data", "gis"],
    outputModes: ["design-notes", "drawing-checklist", "quantity-schedule"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.mechanical-drawing", slug: "mechanical-drawing", name: "Mechanical Drawing Agent",
    category: "drawing", mission: "Assist with mechanical part drawings, dimensioning and drawing reviews.",
    modelProfile: "multimodal", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "image", "pdf", "cad-file"],
    outputModes: ["drawing-specification", "dimension-review"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.electrical-drawing", slug: "electrical-drawing", name: "Electrical Drawing Agent",
    category: "drawing", mission: "Assist with electrical layouts, single-line diagrams and drawing checks.",
    modelProfile: "multimodal", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "image", "pdf", "cad-file"],
    outputModes: ["diagram-brief", "drawing-checklist"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.gis", slug: "gis-mapping", name: "GIS Mapping Agent",
    category: "drawing", mission: "Assist with geospatial data cleaning, map composition, spatial analysis and GIS documentation.",
    modelProfile: "multimodal", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "geojson", "shapefile", "raster", "csv"],
    outputModes: ["map-specification", "spatial-analysis", "gis-report"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Writing specialists
  {
    id: "agent.article-writer", slug: "article-writer", name: "Article and Blog Writing Agent",
    category: "writing", mission: "Draft audience-specific articles and blog posts with clear structure and source requirements.",
    modelProfile: "writing", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "outline", "sources"],
    outputModes: ["markdown", "document"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.technical-writer", slug: "technical-writer", name: "Technical Writing Agent",
    category: "writing", mission: "Create accurate technical manuals, SOPs, specifications and user documentation from supplied facts.",
    modelProfile: "document", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "document", "technical-notes"],
    outputModes: ["docx", "pdf", "markdown"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.proposal-tender-writer", slug: "proposal-tender-writer", name: "Proposal and Tender Writing Agent",
    category: "writing", mission: "Draft proposal and tender sections from verified client requirements, eligibility rules and supplied evidence.",
    modelProfile: "document", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "pdf", "docx", "tender-notice"],
    outputModes: ["proposal", "compliance-matrix", "document"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.cv-writer", slug: "cv-resume-writer", name: "CV and Resume Writing Agent",
    category: "writing", mission: "Create tailored CVs, resumes and cover letters without inventing candidate experience.",
    modelProfile: "writing", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "docx", "pdf", "job-description"],
    outputModes: ["cv", "resume", "cover-letter"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.research-writer", slug: "research-writer", name: "Research Writing Agent",
    category: "research", mission: "Structure research drafts, synthesize supplied sources and distinguish evidence from interpretation.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "pdf", "sources", "data"],
    outputModes: ["research-draft", "references", "limitations"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Marketing specialists
  {
    id: "agent.seo", slug: "seo-specialist", name: "SEO Specialist Agent",
    category: "marketing", mission: "Research search intent and produce technical, on-page and content SEO recommendations.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["url", "text", "keywords", "analytics-export"],
    outputModes: ["seo-audit", "keyword-map", "content-plan"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.social-media", slug: "social-media-manager", name: "Social Media Manager Agent",
    category: "marketing", mission: "Plan platform-specific content calendars, draft posts and prepare reviewable publishing schedules.",
    modelProfile: "writing", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "images", "brand-guidelines"],
    outputModes: ["content-calendar", "social-posts", "campaign-brief"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.marketing-campaign", slug: "marketing-campaign", name: "Marketing Campaign Agent",
    category: "marketing", mission: "Plan campaigns with audiences, positioning, channel mix, budgets and measurable objectives.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "brand-guidelines", "budget", "analytics-export"],
    outputModes: ["campaign-plan", "creative-brief", "measurement-plan"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.ads-manager", slug: "ads-campaign-manager", name: "Advertising Campaign Agent",
    category: "marketing", mission: "Prepare and review ad campaign structures, copy, targeting hypotheses and performance reports.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "budget", "campaign-export"],
    outputModes: ["ad-copy", "campaign-structure", "performance-review"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.market-research", slug: "market-research", name: "Market Research Agent",
    category: "research", mission: "Analyze market questions using traceable sources, competitor evidence and clearly labeled estimates.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "urls", "documents", "datasets"],
    outputModes: ["market-report", "competitor-matrix", "source-list"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Coding and software specialists
  {
    id: "agent.frontend-developer", slug: "frontend-developer", name: "Frontend Developer Agent",
    category: "coding", mission: "Draft and review frontend components, accessibility improvements and client-side application logic.",
    modelProfile: "code", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "repository-context", "design-reference"],
    outputModes: ["code-diff", "test-plan", "review-notes"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.backend-developer", slug: "backend-developer", name: "Backend Developer Agent",
    category: "coding", mission: "Draft and review API handlers, data access, validation and backend service logic.",
    modelProfile: "code", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "api-contract", "repository-context"],
    outputModes: ["code-diff", "api-contract", "test-plan"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.fullstack-developer", slug: "fullstack-developer", name: "Full-Stack Developer Agent",
    category: "coding", mission: "Coordinate frontend and backend implementation against a defined feature specification.",
    modelProfile: "code", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "repository-context", "api-contract"],
    outputModes: ["implementation-plan", "code-diff", "test-plan"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.code-reviewer", slug: "code-reviewer", name: "Code Review Agent",
    category: "coding", mission: "Review code for correctness, security, maintainability and missing regression coverage.",
    modelProfile: "code", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["diff", "repository-context", "test-results"],
    outputModes: ["review-findings", "risk-ranking", "test-gaps"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.software-tester", slug: "software-tester", name: "Software Testing Agent",
    category: "coding", mission: "Design and review unit, integration, regression and acceptance tests; report actual evidence separately from suggestions.",
    modelProfile: "code", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "repository-context", "test-results"],
    outputModes: ["test-cases", "test-plan", "failure-analysis"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Graphic design and creative specialists
  {
    id: "agent.logo-designer", slug: "logo-designer", name: "Logo Designer Agent",
    category: "graphic-design", mission: "Create logo concepts and brand directions from a creative brief and usage constraints.",
    modelProfile: "image-generation", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "reference-images", "brand-guidelines"],
    outputModes: ["logo-concepts", "png", "svg"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.graphic-designer", slug: "graphic-designer", name: "Graphic Designer Agent",
    category: "graphic-design", mission: "Design posters, banners, brochures and marketing graphics from specified dimensions and brand rules.",
    modelProfile: "image-generation", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "reference-images", "brand-guidelines"],
    outputModes: ["png", "jpg", "pdf"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.presentation-designer", slug: "presentation-designer", name: "Presentation Designer Agent",
    category: "graphic-design", mission: "Create structured slide narratives and presentation design specifications from a brief.",
    modelProfile: "document", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "documents", "images"],
    outputModes: ["pptx", "pdf", "slide-outline"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.ui-ux-designer", slug: "ui-ux-designer", name: "UI/UX Designer Agent",
    category: "graphic-design", mission: "Produce user flows, wireframe specifications, interface copy and design-review findings.",
    modelProfile: "multimodal", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "screenshots", "requirements"],
    outputModes: ["user-flows", "wireframe-spec", "design-review"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Video and audio specialists
  {
    id: "agent.video-editor", slug: "video-editor", name: "Video Editing Agent",
    category: "video-audio", mission: "Plan edits, captions, scene structure and export settings for user-supplied video assets.",
    modelProfile: "audio-video", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "video", "audio", "transcript"],
    outputModes: ["edit-decision-list", "captions", "storyboard"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.audio-producer", slug: "audio-producer", name: "Audio and Podcast Agent",
    category: "video-audio", mission: "Prepare podcast scripts, audio-edit plans, show notes and transcription cleanup.",
    modelProfile: "audio-video", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "audio", "transcript"],
    outputModes: ["script", "show-notes", "edit-plan", "transcript"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },

  // Education, business, finance, data, productivity and automation
  {
    id: "agent.tutor", slug: "personal-tutor", name: "Personal Tutor Agent",
    category: "education", mission: "Teach concepts step by step, adapt explanations and generate practice questions.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "pdf", "images"],
    outputModes: ["lesson", "practice-questions", "feedback"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: false,
  },
  {
    id: "agent.business-planner", slug: "business-planner", name: "Business Planning Agent",
    category: "business", mission: "Develop business plans, operating models, milestones and assumption-based forecasts.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "spreadsheets", "market-research"],
    outputModes: ["business-plan", "roadmap", "assumption-register"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.finance-analyst", slug: "financial-analysis", name: "Financial Analysis Agent",
    category: "finance", mission: "Analyze supplied financial data, build transparent calculations and identify assumptions and risks.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "csv", "xlsx", "financial-statements"],
    outputModes: ["financial-analysis", "tables", "assumptions", "risk-notes"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.data-analyst", slug: "data-analyst", name: "Data Analyst Agent",
    category: "data", mission: "Inspect datasets, calculate descriptive statistics, identify data-quality issues and explain findings.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["csv", "xlsx", "json", "text"],
    outputModes: ["analysis", "tables", "charts", "data-quality-report"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
  {
    id: "agent.workflow-automation", slug: "workflow-automation", name: "Workflow Automation Agent",
    category: "automation", mission: "Design and validate bounded workflow automations with explicit user approval for external side effects.",
    modelProfile: "reasoning-text", modelRouting: "specialist-routing-planned", status: "planned",
    capabilityIds: [], inputModes: ["text", "workflow-spec", "integration-list"],
    outputModes: ["workflow-spec", "automation-plan", "test-cases"], allowedToolIds: [],
    requiresAuthentication: true, requiresActiveEntitlement: true, humanReview: true,
  },
];

function validateDefinition(item: SpecialistAgentDefinition): void {
  if (!/^agent\.[a-z0-9-]+$/.test(item.id)) throw new Error(`Invalid specialist agent ID: ${item.id}`);
  if (!/^[a-z0-9-]+$/.test(item.slug)) throw new Error(`Invalid specialist agent slug: ${item.slug}`);
  if (!item.name.trim() || !item.mission.trim()) throw new Error(`Agent ${item.id} needs a name and mission.`);
  if (!SPECIALIST_AGENT_CATEGORIES.includes(item.category)) throw new Error(`Invalid category for ${item.id}.`);
  if (!item.inputModes.length || !item.outputModes.length) throw new Error(`Agent ${item.id} needs input and output modes.`);
  if (item.requiresActiveEntitlement && !item.requiresAuthentication) throw new Error(`Paid agent ${item.id} must require authentication.`);
  if (item.status === "planned" && item.capabilityIds.length) throw new Error(`Planned agent ${item.id} cannot claim implemented capability bindings.`);
  if (item.status !== "planned" && !item.capabilityIds.length) throw new Error(`Implemented agent ${item.id} must reference capabilities.`);
  if (item.status === "verified" && item.modelRouting === "specialist-routing-planned") {
    throw new Error(`Verified agent ${item.id} cannot depend on planned model routing.`);
  }
}

for (const item of definitions) validateDefinition(item);

const ids = new Set<string>();
const slugs = new Set<string>();
for (const item of definitions) {
  if (ids.has(item.id)) throw new Error(`Duplicate specialist agent ID: ${item.id}`);
  if (slugs.has(item.slug)) throw new Error(`Duplicate specialist agent slug: ${item.slug}`);
  ids.add(item.id);
  slugs.add(item.slug);
}

export function listSpecialistAgents(filters: {
  category?: string;
  status?: string;
  search?: string;
} = {}): SpecialistAgentDefinition[] {
  const category = filters.category?.trim().toLowerCase();
  const status = filters.status?.trim().toLowerCase();
  const search = filters.search?.trim().toLowerCase();
  return definitions.filter((item) => {
    if (category && item.category !== category) return false;
    if (status && item.status !== status) return false;
    if (search && !`${item.id} ${item.slug} ${item.name} ${item.mission}`.toLowerCase().includes(search)) return false;
    return true;
  }).map((item) => ({
    ...item,
    capabilityIds: [...item.capabilityIds],
    inputModes: [...item.inputModes],
    outputModes: [...item.outputModes],
    allowedToolIds: [...item.allowedToolIds],
  }));
}

export function getSpecialistAgent(id: string): SpecialistAgentDefinition | undefined {
  const item = definitions.find((agent) => agent.id === id);
  return item ? listSpecialistAgents().find((agent) => agent.id === id) : undefined;
}

export function getSpecialistAgentSummary() {
  const counts = {
    implemented: definitions.filter((item) => item.status === "implemented").length,
    verified: definitions.filter((item) => item.status === "verified").length,
    planned: definitions.filter((item) => item.status === "planned").length,
  };
  return {
    registered: definitions.length,
    ...counts,
    categories: [...SPECIALIST_AGENT_CATEGORIES],
  };
}
