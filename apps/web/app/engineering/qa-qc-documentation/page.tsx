import type { Metadata } from 'next';
import LearningGuide from '../../../../components/LearningGuide';

export const metadata: Metadata = {
  title: 'Construction QA/QC Documentation: Practical Guide | Dia4AI',
  description: 'Learn how construction QA/QC documentation fits together, from inspection and test plans to checklists, inspection requests, non-conformance reports and close-out records.',
  alternates: { canonical: '/engineering/qa-qc-documentation' },
  openGraph: {
    title: 'Construction QA/QC Documentation: Practical Guide | Dia4AI',
    description: 'A practical overview of construction quality records, inspection workflows and document control.',
    url: 'https://dia4ai.com/engineering/qa-qc-documentation',
    type: 'article',
  },
};

export default function ConstructionQaQcGuide() {
  return <LearningGuide
    eyebrow="CIVIL ENGINEERING · CONSTRUCTION QUALITY"
    title="A practical guide to construction QA/QC documentation"
    intro="Construction quality records help a project team show what was planned, inspected, tested, accepted or corrected. A useful document system connects each activity to the applicable drawing, specification, inspection point and responsible reviewer."
    sections={[
      { heading: 'Start with project requirements', paragraphs: ['Before preparing a checklist or inspection request, identify the current approved drawings, project specifications, method statement, inspection and test plan, applicable standards and client requirements. Confirm document revisions and approval status.', 'Requirements differ by contract, discipline, material and jurisdiction. Do not copy acceptance criteria from another project without checking that they apply.'] },
      { heading: 'Understand the core quality documents', paragraphs: ['An inspection and test plan (ITP) identifies activities, inspection stages, acceptance references, responsibilities and required records. Checklists help record whether specified points were reviewed. Inspection requests coordinate a defined inspection with the required parties. Test reports provide evidence of measured results.', 'A non-conformance report (NCR) records a departure from a stated requirement, its disposition and the evidence needed to close it. A corrective-action record should address causes and prevent recurrence where required by the project system.'] },
      { heading: 'Make each record traceable', paragraphs: ['Use consistent project, location, activity, drawing revision, lot or batch, date and document identifiers. Link the record to the relevant ITP line and approved reference. Record actual observations and results; do not pre-fill an acceptance outcome before the inspection occurs.', 'Keep revisions, approvals, attachments and close-out evidence controlled. A complete record should let another reviewer understand what was checked, against which requirement, by whom and with what result.'] },
      { heading: 'A simple inspection workflow', paragraphs: ['The project quality plan and contract determine the exact sequence, notice periods and hold or witness points. A typical coordination workflow can be organized as follows.'], steps: ['Confirm the latest approved drawing, specification and method statement.', 'Identify the activity, location, ITP reference and required inspection stage.', 'Check readiness and gather the records required before requesting inspection.', 'Submit the inspection request using the project document-control process.', 'Record observations, test results, comments and the actual inspection outcome.', 'Resolve comments or non-conformances and attach verified close-out evidence.', 'File the approved record under the correct document number and revision.'] },
      { heading: 'Avoid common documentation failures', paragraphs: ['Common problems include outdated drawing references, missing locations, vague acceptance criteria, unsigned records, test results that cannot be traced to a lot or activity, and NCRs closed without objective evidence. Use a review checklist to detect these gaps before submission.', 'Never fabricate inspection results, signatures, approvals, test certificates or compliance statements. If information is missing, mark it as pending and obtain the evidence from the responsible project source.'] },
      { heading: 'Use templates responsibly', paragraphs: ['A template can help standardize fields and reduce omissions, but it cannot determine project acceptance criteria or replace the approved ITP. Adapt every draft to the contract, project specifications, applicable standards and client procedures, then obtain the required technical approval before use.'] },
    ]}
    takeaway="Good QA/QC documentation is accurate, traceable and tied to approved project requirements. The record must reflect what actually happened—not what someone hopes happened."
    cta="Use Dia4AI to organize a first-draft document outline or checklist, then verify every requirement and acceptance criterion against the approved project documents and obtain qualified review."
  />;
}
