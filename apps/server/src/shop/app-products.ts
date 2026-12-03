export type AppProductManifest = {
  slug: string;
  productName: string;
  field: string;
  shortDescription: string;
  appRoute: string;
  assistantContext: string;
  features: string[];
  sampleLabel: string;
  sampleContent: string;
  resources: Array<{ title: string; type: string; description: string }>;
  starterPrompts: string[];
};

const product = (
  slug: string,
  productName: string,
  field: string,
  shortDescription: string,
  assistantContext: string,
  features: string[],
  sampleLabel: string,
  sampleContent: string,
  starterPrompts: string[]
): AppProductManifest => ({
  slug,
  productName,
  field,
  shortDescription,
  appRoute: `/app/products/${slug}`,
  assistantContext,
  features,
  sampleLabel,
  sampleContent,
  resources: [
    { title: `${productName} starter sample`, type: "Sample", description: "A clearly identified example showing how the workspace is used." },
    { title: `${productName} template`, type: "Template", description: "A ready-made structure for starting the supported workflow." },
    { title: "Dia product guide", type: "Guide", description: "Product-specific guidance for using the workspace, samples and supported outputs." }
  ],
  starterPrompts
});

export const APP_PRODUCTS: AppProductManifest[] = [
  product(
    "civil-qa-qc-workbench",
    "Civil QA/QC Workbench",
    "Engineering",
    "Workspace for inspections, checklists, observations, corrective actions and QA/QC report drafts.",
    "Civil QA/QC workflow: inspection planning, checklist completion, observation drafting, document organization and report preparation.",
    ["Inspection and checklist workspace", "Observation and corrective-action drafting", "QA/QC report examples", "Project-specific Dia prompts", "Export-ready report drafts"],
    "Example inspection record",
    "Activity: Reinforcement inspection\nLocation: Grid B-4\nObservation: Verify bar diameter, spacing, lap length, cover and cleanliness against the approved drawing and specification.\nStatus: Pending engineer verification.",
    ["How do I fill this inspection?", "Create a QA/QC observation from my notes.", "Show me an example of a completed inspection.", "What evidence should I record before closing this item?"]
  ),
  product(
    "structural-design-workbench",
    "Structural Design Workbench",
    "Engineering",
    "Organize structural design inputs, calculations, assumptions and review records in one workspace.",
    "Structural engineering workflow: load inputs, design basis, calculation organization, detailing notes and review evidence.",
    ["Design input workspace", "Calculation organization", "Load and assumption records", "Review checklist", "Design documentation draft"],
    "Example design basis",
    "Structure: reinforced-concrete frame\nInputs: geometry, materials, loads and applicable design standard\nStatus: Inputs require project-specific verification.",
    ["How should I enter my design inputs?", "Organize these calculations.", "What should I verify before design review?"]
  ),
  product(
    "geotechnical-workbench",
    "Geotechnical Engineering Workbench",
    "Engineering",
    "Workspace for soil investigation records, foundation inputs, calculations and geotechnical reporting.",
    "Geotechnical workflow: site investigation data, soil parameters, foundation assessment, earthwork and report organization.",
    ["Borehole data workspace", "Soil parameter records", "Foundation assessment support", "Earthwork calculations", "Geotechnical report structure"],
    "Example borehole record",
    "Borehole BH-01\nDepth: 0-3 m\nMaterial: Record verified field and laboratory classification before design use.",
    ["How do I organize borehole data?", "Help me check these soil inputs.", "Build a geotechnical report structure."]
  ),
  product(
    "highway-transport-workbench",
    "Highway & Transportation Workbench",
    "Engineering",
    "Workspace for road geometry, traffic, pavement, quantities and transportation project documentation.",
    "Transportation engineering workflow: alignment inputs, traffic data, pavement design records, quantities and project reporting.",
    ["Road design input workspace", "Traffic data records", "Pavement calculation organization", "Quantity schedules", "Project report drafts"],
    "Example road design record",
    "Chainage: 0+000 to 0+500\nInputs: alignment, traffic, terrain and pavement criteria\nStatus: Confirm against approved project design basis.",
    ["How do I enter road design data?", "Organize this pavement calculation.", "Prepare a road project report outline."]
  ),
  product(
    "water-hydraulics-workbench",
    "Water Resources & Hydraulics Workbench",
    "Engineering",
    "Workspace for hydrology, hydraulics, drainage and water-resources project calculations.",
    "Water engineering workflow: rainfall/runoff inputs, hydraulic calculations, drainage records and design documentation.",
    ["Hydrology input workspace", "Hydraulic calculation records", "Drainage design support", "Quantity schedules", "Technical report structure"],
    "Example drainage record",
    "Catchment: Project-specific\nInputs: area, rainfall, runoff coefficient and design criteria\nStatus: Verify values before final design.",
    ["How do I set up this drainage calculation?", "Check my hydraulic inputs.", "Prepare a technical report structure."]
  ),
  product(
    "survey-geomatics-workbench",
    "Surveying & Geomatics Workbench",
    "Engineering",
    "Workspace for survey observations, coordinates, leveling, traversing and GIS-oriented project records.",
    "Surveying and geomatics workflow: field observations, coordinate records, quality checks, mapping inputs and reporting.",
    ["Coordinate workspace", "Leveling and traverse records", "Survey QA checklist", "GIS data organization", "Survey report drafts"],
    "Example survey record",
    "Point ID: P-001\nCoordinates: Project survey data\nCheck: Verify instrument, datum, units and field closure before final use.",
    ["How do I enter these survey observations?", "Help me check this traverse.", "Prepare my survey report structure."]
  ),
  product(
    "mechanical-design-workbench",
    "Mechanical Design Workbench",
    "Engineering",
    "Workspace for mechanical design inputs, calculations, drawings and manufacturing documentation.",
    "Mechanical engineering workflow: design inputs, component calculations, drawing records, material selection and review.",
    ["Design input workspace", "Component calculation records", "Drawing/document checklist", "Material records", "Review workflow"],
    "Example component record",
    "Component: Project-specific\nInputs: loads, dimensions, material and operating conditions\nStatus: Engineering review required.",
    ["How do I organize this mechanical design?", "Check my component inputs.", "What should be included in the drawing package?"]
  ),
  product(
    "electrical-design-workbench",
    "Electrical Design Workbench",
    "Engineering",
    "Workspace for electrical loads, circuits, equipment schedules, calculations and project documentation.",
    "Electrical engineering workflow: load schedules, circuit records, equipment data, calculation organization and review.",
    ["Load schedule workspace", "Circuit records", "Equipment schedule", "Calculation organization", "Electrical documentation"],
    "Example load schedule",
    "Panel: P-01\nConnected load: Project-specific\nCheck: Verify demand factors, cable sizing, protection and applicable standards.",
    ["How do I build this load schedule?", "Check these electrical inputs.", "Prepare an electrical design checklist."]
  ),
  product(
    "software-engineering-workbench",
    "Software Engineering Workbench",
    "Engineering",
    "Workspace for software requirements, architecture, implementation tasks, testing and technical documentation.",
    "Software engineering workflow: requirements, architecture, implementation planning, testing, QA and release documentation.",
    ["Requirements workspace", "Architecture records", "Implementation task board", "Test-case workspace", "Release documentation"],
    "Example software requirement",
    "Requirement: User authentication\nAcceptance: Valid credentials create an authenticated session and invalid credentials are rejected.",
    ["Turn this idea into requirements.", "Create test cases for this feature.", "Review this software architecture."]
  ),
  product(
    "renewable-energy-workbench",
    "Renewable Energy & Solar Workbench",
    "Engineering",
    "Workspace for solar and renewable-energy project inputs, calculations, layouts, QA/QC and documentation.",
    "Renewable-energy workflow: resource inputs, system sizing, layout records, installation QA/QC and project documentation.",
    ["Solar sizing workspace", "Equipment schedule", "Layout records", "Installation QA/QC", "Project documentation"],
    "Example solar project record",
    "System: Project-specific\nInputs: location, energy demand, module/inverter data and design criteria\nStatus: Verify design before construction.",
    ["How do I size this system?", "Create a solar QA/QC checklist.", "Organize my project documentation."]
  ),
  product(
    "chemical-process-workbench",
    "Chemical & Process Engineering Workbench",
    "Engineering",
    "Workspace for process inputs, mass and energy balances, equipment records and process documentation.",
    "Chemical engineering workflow: process definition, balances, equipment data, safety and technical documentation.",
    ["Process flow workspace", "Mass-balance records", "Energy-balance records", "Equipment schedule", "Process report structure"],
    "Example process record",
    "Process unit: Project-specific\nInputs: flow, composition, temperature and pressure\nStatus: Verify against approved process basis.",
    ["Help me organize this mass balance.", "What inputs are missing?", "Prepare a process report outline."]
  ),
  product(
    "industrial-manufacturing-workbench",
    "Industrial & Manufacturing Workbench",
    "Engineering",
    "Workspace for production planning, process improvement, quality control and manufacturing records.",
    "Industrial engineering workflow: process mapping, production planning, quality records, capacity and improvement analysis.",
    ["Process mapping", "Production planning", "Quality-control workspace", "Capacity records", "Improvement action tracking"],
    "Example process map",
    "Process: Project-specific\nInputs: cycle time, resources, sequence and quality checkpoints\nStatus: Validate with the operating team.",
    ["Map this production process.", "Find the missing quality checkpoints.", "Build an improvement plan."]
  ),
  product(
    "automotive-engineering-workbench",
    "Automotive Engineering Workbench",
    "Engineering",
    "Workspace for vehicle systems, maintenance records, calculations and automotive project documentation.",
    "Automotive engineering workflow: vehicle-system records, diagnostics organization, maintenance planning and technical documentation.",
    ["Vehicle system workspace", "Diagnostic record", "Maintenance planning", "Performance calculations", "Technical report structure"],
    "Example diagnostic record",
    "Vehicle/system: Project-specific\nSymptom: Record verified observation\nCheck: Separate measured evidence from assumptions.",
    ["How do I record this diagnostic?", "Organize the maintenance plan.", "What evidence should I verify?"]
  ),
  product(
    "aerospace-engineering-workbench",
    "Aerospace Engineering Workbench",
    "Engineering",
    "Workspace for aerospace project requirements, calculations, verification records and technical documentation.",
    "Aerospace workflow: requirements, design records, verification evidence and controlled technical documentation.",
    ["Requirements workspace", "Design record organization", "Verification matrix", "Configuration records", "Technical documentation"],
    "Example verification record",
    "Requirement: Project-specific\nVerification method: Analysis/test/inspection as applicable\nStatus: Evidence must be verified before acceptance.",
    ["Create a verification matrix.", "Organize these requirements.", "What evidence is needed for verification?"]
  ),
  product(
    "petroleum-mining-workbench",
    "Petroleum & Mining Engineering Workbench",
    "Engineering",
    "Workspace for field records, production data, planning inputs, quantities and technical reporting.",
    "Petroleum and mining workflow: field data organization, planning records, production/quantity analysis and technical reporting.",
    ["Field data workspace", "Production records", "Planning support", "Quantity tracking", "Technical report structure"],
    "Example field record",
    "Location: Project-specific\nObservation/data: Record verified field measurement\nStatus: Confirm source and units before analysis.",
    ["How should I structure this field data?", "Build a production report.", "Check my units and inputs."]
  ),
  product(
    "agricultural-engineering-workbench",
    "Agricultural Engineering Workbench",
    "Engineering",
    "Workspace for irrigation, farm systems, machinery and agricultural engineering project planning.",
    "Agricultural engineering workflow: irrigation inputs, machinery records, farm-system planning and project documentation.",
    ["Irrigation planning", "Farm system records", "Machinery calculations", "Quantity schedules", "Project documentation"],
    "Example irrigation record",
    "Area: Project-specific\nInputs: crop, soil, water source and irrigation criteria\nStatus: Verify field data before final design.",
    ["Set up this irrigation plan.", "Check the required inputs.", "Prepare my project report."]
  ),
  product(
    "biomedical-engineering-workbench",
    "Biomedical Engineering Workbench",
    "Engineering",
    "Workspace for biomedical device projects, requirements, verification records and technical documentation.",
    "Biomedical engineering workflow: requirements, device records, verification planning and controlled documentation.",
    ["Requirements workspace", "Device project records", "Verification matrix", "Risk/action records", "Technical documentation"],
    "Example device requirement",
    "Requirement: Project-specific\nVerification: Define objective evidence and acceptance criteria\nStatus: Review before use.",
    ["Turn these needs into requirements.", "Build a verification matrix.", "Organize this device project."]
  ),
  product(
    "marine-ocean-workbench",
    "Marine & Ocean Engineering Workbench",
    "Engineering",
    "Workspace for marine project requirements, design records, calculations and technical documentation.",
    "Marine and ocean engineering workflow: project inputs, design records, verification and controlled documentation.",
    ["Project requirements", "Design records", "Calculation organization", "Inspection checklist", "Technical reports"],
    "Example marine project record",
    "Project: Project-specific\nDesign input: Record approved environmental and operational criteria\nStatus: Verify before final design.",
    ["Organize this marine project.", "Create an inspection checklist.", "What design inputs are missing?"]
  ),
  product(
    "bim-cad-cae-workbench",
    "BIM, CAD & CAE Workbench",
    "Engineering",
    "Unified workspace for BIM/CAD/CAE project organization, standards, drawings, models and review records.",
    "BIM/CAD/CAE workflow: model/drawing organization, standards, coordination, QA and deliverable tracking.",
    ["Drawing/model register", "BIM coordination checklist", "CAD standards workspace", "Review records", "Deliverable tracker"],
    "Example model review record",
    "Model: Project-specific\nReview: Check naming, coordinates, units, levels, clashes and approved revision status.",
    ["How do I organize this model?", "Create a BIM review checklist.", "Check this drawing register."]
  ),
  product(
    "business-planning-workbench",
    "Business Planning Workbench",
    "Business & Management",
    "Workspace for business ideas, market research, planning, budgets and execution tracking.",
    "Business planning workflow: goals, market assumptions, offer, operating plan, financial structure and execution tracking.",
    ["Business model workspace", "Market research records", "Budget planning", "Action roadmap", "Decision log"],
    "Example business plan",
    "Goal: Define a measurable business outcome\nMarket: Record verified customer and competitor evidence\nStatus: Assumptions require validation.",
    ["Turn my idea into a business plan.", "What research is missing?", "Build my first 90-day roadmap."]
  ),
  product(
    "tender-proposal-workbench",
    "Tender & Proposal Workbench",
    "Business & Management",
    "Workspace for tender requirements, compliance matrices, proposals, schedules and submission preparation.",
    "Tender workflow: requirement extraction, compliance tracking, proposal drafting, schedule organization and submission checks.",
    ["Tender requirement tracker", "Compliance matrix", "Proposal workspace", "Submission checklist", "Document register"],
    "Example compliance matrix",
    "Requirement: Project-specific\nResponse: Map requirement to evidence and proposal section\nStatus: Verify against the tender document.",
    ["Extract the tender requirements.", "Build a compliance matrix.", "Check my submission package."]
  ),
  product(
    "business-finance-workbench",
    "Business Finance & Budget Workbench",
    "Business & Management",
    "Workspace for budgets, cost tracking, financial planning and management reporting.",
    "Business finance workflow: budget structure, cost records, variance analysis and management reporting.",
    ["Budget workspace", "Cost tracker", "Variance records", "Management report structure", "Planning scenarios"],
    "Example budget record",
    "Category: Project-specific\nBudget: Enter verified amount\nActual: Enter verified amount\nVariance: Calculate and explain the difference.",
    ["Build this budget.", "Explain this variance.", "Prepare a management report."]
  ),
  product(
    "education-study-workbench",
    "Study & Learning Workbench",
    "Education & Study",
    "Interactive study workspace combining notes, examples, practice tasks and Dia guidance.",
    "Learning workflow: understand concepts, review examples, practice, check answers and plan revision.",
    ["Study workspace", "Structured notes", "Practice prompts", "Revision planner", "Dia learning guide"],
    "Example study session",
    "Topic: Project-specific\nGoal: Explain the concept, review an example, attempt practice and identify weak areas.",
    ["Teach me this topic.", "Give me a practice session.", "Explain my mistake.", "Make a revision plan."]
  ),
  product(
    "exam-preparation-workbench",
    "Exam Preparation Workbench",
    "Education & Study",
    "Workspace for syllabus mapping, practice sessions, revision and progress tracking.",
    "Exam workflow: syllabus coverage, question practice, answer review and revision planning.",
    ["Syllabus tracker", "Practice sessions", "Answer review", "Weak-topic tracker", "Revision roadmap"],
    "Example practice session",
    "Subject: Project-specific\nTopic: Project-specific\nTask: Attempt before reviewing the explanation.",
    ["Start a practice session.", "Test me on this topic.", "Explain why my answer is wrong."]
  ),
  product(
    "research-writing-workbench",
    "Research & Writing Workbench",
    "Research & Writing",
    "Workspace for research questions, sources, outlines, drafts, review and document preparation.",
    "Research workflow: question definition, source organization, evidence notes, outline, drafting and review.",
    ["Research question workspace", "Source register", "Evidence notes", "Outline builder", "Draft review"],
    "Example research record",
    "Question: Project-specific\nSource: Record source metadata\nEvidence: Separate source evidence from interpretation.",
    ["Help me define my research question.", "Organize these sources.", "Build an evidence-based outline."]
  ),
  product(
    "software-product-workbench",
    "Software Product Workbench",
    "Software & Digital Products",
    "Workspace for software product requirements, architecture, implementation, testing and release planning.",
    "Software product workflow: requirements, UX, architecture, implementation, testing, QA and release evidence.",
    ["Product requirements", "UX/workflow planning", "Architecture workspace", "Test plan", "Release checklist"],
    "Example product requirement",
    "Outcome: Project-specific\nAcceptance: Define observable acceptance criteria\nStatus: Requirement must be testable before implementation.",
    ["Turn this idea into a product plan.", "Design the workflow.", "Create acceptance tests."]
  ),
  product(
    "dashboard-analytics-workbench",
    "Dashboard & Analytics Workbench",
    "Software & Digital Products",
    "Workspace for dashboard requirements, data definitions, KPI design and reporting workflows.",
    "Analytics workflow: define decisions, metrics, data sources, dashboard layout and validation.",
    ["KPI workspace", "Data-source register", "Dashboard layout", "Metric definitions", "Validation checklist"],
    "Example KPI definition",
    "KPI: Project-specific\nDefinition: State calculation and source\nOwner: Define accountable role\nStatus: Validate before reporting.",
    ["Define the right KPIs.", "Design this dashboard.", "Check these metric definitions."]
  ),
  product(
    "design-creative-workbench",
    "Design & Creative Workbench",
    "Design & Creative",
    "Workspace for creative briefs, concepts, assets, review rounds and final delivery organization.",
    "Creative workflow: brief, concepts, asset requirements, review feedback and final delivery preparation.",
    ["Creative brief", "Concept workspace", "Asset checklist", "Review rounds", "Delivery checklist"],
    "Example creative brief",
    "Objective: Project-specific\nAudience: Define target audience\nDeliverable: Define format, dimensions and acceptance criteria.",
    ["Turn this idea into a creative brief.", "Organize the assets I need.", "Prepare a review checklist."]
  ),
  product(
    "presentation-workbench",
    "Presentation Builder Workbench",
    "Design & Creative",
    "Workspace for presentation structure, slide planning, evidence, speaker notes and review.",
    "Presentation workflow: audience, objective, storyline, evidence, slide structure and final review.",
    ["Slide outline", "Storyline workspace", "Evidence register", "Speaker notes", "Final review checklist"],
    "Example slide plan",
    "Slide 1: Objective\nSlide 2: Context/evidence\nSlide 3: Proposed solution\nSlide 4: Next steps\nStatus: Adapt to the actual audience and evidence.",
    ["Build my presentation structure.", "Improve this storyline.", "Create speaker notes."]
  )
];

export function getAppProductManifest(slug: string) {
  return APP_PRODUCTS.find(product => product.slug === slug);
}
