import type { Metadata } from 'next';
import LearningGuide from '../../../../components/LearningGuide';

export const metadata: Metadata = {
  title: 'BOQ Preparation & Construction Quantity Estimation Guide | Dia4AI',
  description: 'Learn a traceable construction quantity estimation workflow: review drawings, define measurement rules, calculate quantities, record assumptions and check a bill of quantities.',
  alternates: { canonical: '/engineering/boq-quantity-estimation' },
  openGraph: {
    title: 'BOQ Preparation & Quantity Estimation Guide | Dia4AI',
    description: 'A practical guide to measurement records, quantity calculations and BOQ review.',
    url: 'https://dia4ai.com/engineering/boq-quantity-estimation',
    type: 'article',
  },
};

export default function BoqQuantityEstimationGuide() {
  return <LearningGuide
    eyebrow="CIVIL ENGINEERING · QUANTITY ESTIMATION"
    title="How to prepare a traceable construction BOQ"
    intro="A bill of quantities is only as reliable as its measurement basis, drawing references, assumptions and review process. A disciplined workflow makes it easier to explain where each quantity came from and what still needs confirmation."
    sections={[
      { heading: 'Establish the measurement basis', paragraphs: ['Collect the current approved drawings, specifications, schedules, addenda and the contract measurement rules. Confirm units, measurement conventions, inclusions, exclusions and the required BOQ format before taking off quantities.', 'Create a drawing register with drawing number, title, revision and status. List missing, conflicting or unclear information as a query instead of silently making an assumption.'] },
      { heading: 'Break the work into measurable items', paragraphs: ['Organize the scope into a work breakdown structure that suits the project and measurement rules—for example, earthworks, concrete, reinforcement, formwork, masonry and finishes where relevant. Give each BOQ item a clear description, unit and reference.', 'Avoid combining work with different units, specifications or measurement rules into one unclear line. Keep descriptions specific enough for a reviewer to understand the measured scope.'] },
      { heading: 'Record calculations and references', paragraphs: ['For each quantity, record the drawing reference, location, dimensions, formula, unit, deductions and assumptions. Keep dimensions visible so another estimator can reproduce the calculation. Use consistent rounding and unit conversions.', 'For concrete, reinforcement, excavation or other technical quantities, check the relevant geometry, schedules, laps, waste rules and measurement conventions. Do not apply generic allowances unless the contract or approved estimating basis supports them.'] },
      { heading: 'A repeatable takeoff workflow', paragraphs: ['A controlled takeoff is iterative. Update the register when a drawing revision changes and identify which BOQ items need remeasurement.'], steps: ['Confirm the scope, drawing register and applicable method of measurement.', 'Create a BOQ work breakdown and assign item numbers and units.', 'Measure each item from the correct drawing revision.', 'Record dimensions, calculation steps, location and source reference.', 'Check units, arithmetic, deductions, overlaps and omissions.', 'Compare quantities with schedules or independent checks where available.', 'List assumptions, exclusions, clarifications and unresolved design queries.', 'Issue the draft for independent review before it is used for pricing or procurement.'] },
      { heading: 'Review the BOQ before issue', paragraphs: ['Check that every item has a consistent description, unit, quantity and measurement reference. Review for duplicated scope, missing work, inconsistent revisions, arithmetic errors and unexplained provisional quantities.', 'Separate measured quantities from assumptions and provisional items. Keep a change log so revisions can be traced to updated drawings, instructions or agreed clarifications.'] },
      { heading: 'Understand the limits of an estimate', paragraphs: ['A learning example or preliminary takeoff is not a tender quantity, construction instruction or certified measurement. Rates, taxes, market prices, productivity, wastage and contractual treatment require project-specific evidence and review.', 'Never present an unverified quantity as final. Mark unresolved information clearly and obtain review from the responsible estimator or qualified project professional.'] },
    ]}
    takeaway="A defensible BOQ lets a reviewer trace every quantity to a drawing, measurement rule, calculation and stated assumption."
    cta="Use Dia4AI to structure a draft BOQ or measurement checklist, then independently verify dimensions, units, drawing revisions and contractual measurement rules before relying on it."
  />;
}
