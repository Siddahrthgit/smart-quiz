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

export const APP_PRODUCTS: AppProductManifest[] = [
  {
    slug: "civil-qa-qc-workbench",
    productName: "Civil QA/QC Workbench",
    field: "Engineering & construction",
    shortDescription: "A field-ready workspace for organizing inspections, checklists, observations and QA/QC report drafts.",
    appRoute: "/app/products/civil-qa-qc-workbench",
    assistantContext: "Civil QA/QC workflow: inspection planning, checklist completion, observation drafting, document organization and report preparation. Engineering approval remains with the responsible professional.",
    features: [
      "Inspection and checklist workspace",
      "Observation and corrective-action drafting",
      "Ready-made QA/QC report examples",
      "Project-specific prompts for Dia",
      "Export-ready structured report drafts"
    ],
    sampleLabel: "Example inspection record",
    sampleContent: "Activity: Reinforcement inspection\nLocation: Grid B-4\nObservation: Verify bar diameter, spacing, lap length, cover and cleanliness against the approved drawing and specification.\nStatus: Pending engineer verification.",
    resources: [
      { title: "Inspection checklist sample", type: "Sample", description: "A structured example showing the fields to complete during an inspection." },
      { title: "QA/QC report template", type: "Template", description: "A ready-made structure for turning verified observations into a report." },
      { title: "Field notes guide", type: "Notes", description: "Practical prompts for recording evidence, location, status and follow-up." }
    ],
    starterPrompts: [
      "How do I fill this inspection?",
      "Create a QA/QC observation from my notes.",
      "Show me an example of a completed inspection.",
      "What evidence should I record before closing this item?"
    ]
  }
];

export function getAppProductManifest(slug: string) {
  return APP_PRODUCTS.find(product => product.slug === slug);
}
