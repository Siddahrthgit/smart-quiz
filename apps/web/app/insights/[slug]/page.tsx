import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type Section = { heading: string; paragraphs: string[]; bullets?: string[] };

const articles: Record<string, {
  title: string; description: string; category: string; readTime: string;
  intro: string; sections: Section[];
}> = {
  'solar-pv-foundation-quality-control': {
    title: 'A practical quality-control checklist for solar PV foundations',
    description: 'A field-focused sequence for checking solar PV foundation setting-out, reinforcement, concrete, embedded items and handover evidence.',
    category: 'Engineering · Quality control', readTime: '8 min read',
    intro: 'Solar PV foundation work is repetitive, but repetition does not make it risk-free. Small setting-out or level errors can accumulate across rows, while missing inspection evidence can make otherwise acceptable work difficult to demonstrate. A reliable quality-control process connects approved documents, field checks, hold points and traceable records.',
    sections: [
      { heading: '1. Start with the approved information', paragraphs: ['Before mobilising a crew, confirm that the team is working from the latest approved drawings, specifications, method statement and inspection and test plan. Check the revision status and make sure superseded drawings are removed from the work area.', 'Create a simple location register for the foundation rows or blocks. It should let the inspector connect each physical foundation to its drawing reference, inspection request, concrete record and any corrective action.'] , bullets: ['Approved drawing and revision available at the work front', 'Foundation type, dimensions and tolerances identified', 'Survey control points and benchmark confirmed', 'Inspection stages and hold points understood by the crew'] },
      { heading: '2. Verify setting-out before excavation or drilling', paragraphs: ['Check coordinates, row spacing, orientation and offsets against the approved setting-out data. Confirm that the survey instrument is within calibration and that the control points are protected. Where the design uses different foundation types, mark them clearly so the wrong detail is not repeated across a large work area.', 'Record the measured position and elevation using the project tolerance. Do not replace a specified tolerance with an informal site assumption. Escalate discrepancies before proceeding to the next irreversible activity.'] },
      { heading: '3. Inspect the foundation preparation and reinforcement', paragraphs: ['For excavated foundations, check the founding level, dimensions, ground condition, cleanliness and any specified blinding or bearing preparation. For driven or bored systems, follow the approved installation procedure and the project-specific acceptance criteria.', 'Where reinforcement is specified, verify bar diameter, spacing, cover, lap or anchorage details, cage stability and cleanliness. Check that the cage will remain in its approved position during concrete placement. Photograph critical details before they are concealed.'] },
      { heading: '4. Control concrete placement and embedded items', paragraphs: ['Confirm that the approved mix and delivery documentation match the pour requirement. Record delivery time, batch details, concrete test samples and the relevant environmental conditions in accordance with the project specification and testing plan.', 'Before and during placement, verify formwork stability, concrete cover, anchor bolt template position, projection, orientation and level. Prevent displacement during vibration and finishing. Record any interruption, rejected load or nonconforming test result and follow the project procedure for disposition.'] },
      { heading: '5. Close the inspection loop', paragraphs: ['A completed pour is not the end of quality control. Check curing and protection, stripping requirements, visible defects, final top level, bolt condition and any specified strength or release criteria before loading or installing the supported structure.', 'Keep records organised by location rather than only by date. This makes it possible to trace a specific foundation back to its inspection and test evidence during installation, client review or handover.'] , bullets: ['Approved inspection requests and checklists', 'Survey reports and as-built coordinates or levels', 'Concrete delivery tickets and test reports', 'Photographs before concealment and after completion', 'Nonconformance reports, corrective actions and closure evidence', 'Final location register and handover index'] },
      { heading: '6. Use a simple daily control rhythm', paragraphs: ['A practical daily rhythm is to brief the crew on the next work area, confirm the current drawing revision, inspect the first completed unit, review any repeated defect, and update the location register before the shift ends. Sampling and inspection frequency must follow the approved ITP and contract requirements; a first-unit check does not replace required inspection of subsequent work.', 'The best checklist is the one that reflects the project documents and is consistently used. This guide is general information, not a substitute for the project specification, approved ITP, local regulations or the responsible engineer’s direction.'] },
    ],
  },
  'turn-an-idea-into-a-clear-scope': {
    title: 'How to turn an unfinished idea into a clear scope of work',
    description: 'A repeatable method for defining outcomes, deliverables, assumptions, exclusions, acceptance criteria, budget and next decisions.',
    category: 'Project planning', readTime: '6 min read',
    intro: 'Many projects become expensive because people start discussing tools and features before they agree on the outcome. A clear scope makes the work understandable to the customer, the person delivering it and anyone who must approve the result. It also makes it easier to decide whether an existing product is enough or whether custom work is needed.',
    sections: [
      { heading: '1. Describe the result, not the proposed tool', paragraphs: ['Begin with one sentence that explains what should be different when the work is finished. “I need a dashboard” is a solution idea. “I need to see open site issues, responsible people and overdue actions in one place” describes the outcome.', 'Ask who will use the result, what decision it should support and how often it will be used. These answers help separate essential requirements from optional features.'] },
      { heading: '2. Define the deliverables', paragraphs: ['List the things the customer will actually receive. Deliverables might include a working web page, a report, a spreadsheet, a drawing package, source files, a training session or a handover note. Avoid vague promises such as “complete solution” unless the components are itemised.', 'For each deliverable, state its format, quantity, language, required inputs and whether editable source files are included. If a sample or preview exists, identify whether it is a genuine sample or only an illustration.'] },
      { heading: '3. Write assumptions and exclusions', paragraphs: ['Assumptions explain what must be true for the estimate to hold. Examples include the customer supplying approved drawings, data being available in a specified format, or an existing system providing an API.', 'Exclusions identify work that is not included. Hosting, domain registration, paid third-party services, professional certification, site visits, revisions beyond an agreed number and ongoing maintenance are common examples that should be clarified rather than left implicit.'] },
      { heading: '4. Agree how acceptance will be measured', paragraphs: ['An acceptance criterion is an observable test. “Easy to use” is subjective; “a user can create a record, save it and find it again using its reference number” is testable. Define who reviews the result, what evidence is required and how defects are handled.', 'For technical or regulated work, acceptance must also follow the relevant contract, specification, standards and qualified review process. A demonstration alone may not establish compliance.'] },
      { heading: '5. Estimate the whole cost and schedule', paragraphs: ['Separate one-time delivery costs from recurring costs. Include dependencies such as hosting, licences, data preparation, payment fees, maintenance and support. State the currency, tax treatment if known, quote validity and what could change the estimate.', 'Break the schedule into milestones with inputs and approval points. A useful plan shows what happens next and what is waiting on the customer, rather than promising a delivery date without knowing the dependencies.'] },
      { heading: '6. Use a short scope summary before work begins', paragraphs: ['Before authorising work, make sure both sides can answer: what will be delivered, what is excluded, what it costs, when it is expected, what the customer must provide, how completion is checked and what happens if requirements change. If any of these answers are missing, the scope is not ready for payment or execution.'] , bullets: ['Goal and intended users', 'Deliverables and file formats', 'Inputs, assumptions and exclusions', 'Acceptance criteria and review owner', 'One-time and recurring costs', 'Milestones, dependencies and support terms'] },
    ],
  },
  'responsible-ai-for-engineering-work': {
    title: 'Using AI in engineering work without outsourcing professional judgment',
    description: 'A practical review workflow for checking AI-generated calculations, method statements, reports and technical documents before use.',
    category: 'AI · Professional practice', readTime: '7 min read',
    intro: 'AI can help organise information, explain concepts, draft documents and identify questions that deserve attention. It can also produce confident statements that are incomplete, unsupported or wrong. In engineering, the safe question is not whether AI can generate an answer; it is how that answer will be checked before anyone relies on it.',
    sections: [
      { heading: '1. Give the system bounded inputs', paragraphs: ['State the project context, intended audience, applicable document revision, units, constraints and expected output. Provide only information you are authorised to share. Remove personal or commercially sensitive data unless the service and your organisation’s rules permit its use.', 'Ask the system to identify missing inputs instead of silently filling gaps. For calculations, specify the governing assumptions and ask for units and intermediate steps so a reviewer can reproduce the reasoning.'] },
      { heading: '2. Separate facts, assumptions and suggestions', paragraphs: ['A useful draft should distinguish information supplied by the user, information taken from a cited source, assumptions introduced to complete the draft and suggestions that need a decision. If the tool cannot show where a technical claim came from, treat that claim as unverified.', 'Do not treat a generated reference, standard clause, test result or project detail as genuine until it has been checked against the original source.'] },
      { heading: '3. Verify technical work independently', paragraphs: ['Check calculations using an approved method or independent calculation. Confirm units, load cases, boundary conditions, material properties, design combinations, code editions and safety factors against the project requirements. A plausible-looking number is not evidence of correctness.', 'For method statements and inspection plans, compare every activity, acceptance criterion, responsibility and hold point with the approved contract documents and the responsible engineer’s requirements.'] },
      { heading: '4. Protect document control and confidentiality', paragraphs: ['Keep the document number, revision, author, reviewer, approval status and source references visible. Do not allow AI-generated text to bypass the organisation’s normal technical review, document-control or approval workflow.', 'Never upload client drawings, personal information, proprietary methods or restricted records to an AI service unless you have permission and the service’s data handling terms have been assessed.'] },
      { heading: '5. Use a human approval gate', paragraphs: ['The person authorised under the project’s quality and engineering procedures must decide whether the output is suitable for issue or construction use. AI may help prepare a draft or a review checklist; it does not hold professional responsibility, sign off a design or replace a statutory approval.', 'For high-consequence decisions, record who checked the work, which source documents were used, what changes were made and who approved the final version.'] },
      { heading: 'A practical review checklist', paragraphs: ['Before using an AI-assisted engineering document, confirm that its inputs are authorised, its source references are real, its assumptions are visible, its calculations are independently checked, its revision is controlled and its final approval comes from the correct qualified person. If one of these controls is missing, keep the document in draft status.'] , bullets: ['Check source drawings, specifications and standards', 'Recalculate important values independently', 'Verify units, assumptions and boundary conditions', 'Remove invented or untraceable references', 'Protect confidential and personal information', 'Obtain the required qualified review and approval'] },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(articles).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = articles[slug];
  if (!article) return {};
  return {
    title: `${article.title} | Dia4AI Insights`,
    description: article.description,
    alternates: { canonical: `https://dia4ai.com/insights/${slug}` },
    openGraph: { title: article.title, description: article.description, type: 'article', url: `https://dia4ai.com/insights/${slug}` },
  };
}

export default async function InsightArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles[slug];
  if (!article) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: '2026-12-05',
    dateModified: '2026-12-05',
    author: { '@type': 'Organization', name: 'Dia4AI Editorial Team', url: 'https://dia4ai.com/about' },
    publisher: { '@type': 'Organization', name: 'Dia4AI', url: 'https://dia4ai.com' },
    mainEntityOfPage: `https://dia4ai.com/insights/${slug}`,
  };

  return (
    <main className="article-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header><Link href="/" className="brand"><span>D</span><b>Dia4AI</b></Link><nav><Link href="/insights">All insights</Link><Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link></nav></header>
      <article>
        <Link className="back" href="/insights">← All insights</Link>
        <p className="eyebrow">{article.category} · {article.readTime}</p>
        <h1>{article.title}</h1>
        <p className="lead">{article.intro}</p>
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets ? <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul> : null}
          </section>
        ))}
        <p className="disclaimer">This guide is general educational information. Always follow applicable laws, project specifications, approved procedures and qualified professional advice for your situation.</p>
        <div className="next"><b>Have a project in mind?</b><p>Use the Dia4AI planning flow to describe the outcome, clarify the scope and review the next steps before committing.</p><Link href="/build">Have an Idea? Build It. ↗</Link></div>
      </article>
      <footer><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/support">Contact Dia4AI</Link></footer>
      <style jsx>{`
        :global(body){margin:0;background:#f7f8fb;color:#15213b;font-family:Arial,Helvetica,sans-serif}
        .article-page{min-height:100vh;padding:0 22px}.article-page header{max-width:1080px;margin:auto;min-height:74px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e1e6ef;gap:18px}.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#15213b}.brand span{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:#2056ff;color:#fff;font-weight:800}.article-page nav{display:flex;gap:20px}.article-page nav a,.back{font-size:12px;color:#41506b;text-decoration:none}.article-page article{max-width:760px;margin:0 auto;padding:42px 0 80px}.back{display:inline-block;margin-bottom:25px;color:#2056ff}.eyebrow{font-size:10px;letter-spacing:1.2px;color:#2056ff;font-weight:800}.article-page h1{font:400 clamp(38px,5.5vw,58px)/1.08 Georgia,serif;letter-spacing:-1.7px;margin:14px 0 22px}.lead{font:400 18px/1.8 Georgia,serif;color:#43516a;border-bottom:1px solid #dfe4ed;padding-bottom:28px}.article-page section{margin-top:30px}.article-page h2{font:400 27px/1.2 Georgia,serif;margin:0 0 12px}.article-page section p,.article-page li{font-size:15px;line-height:1.9;color:#46536b}.article-page ul{padding-left:23px}.disclaimer{margin-top:38px;padding:15px;border-left:3px solid #2056ff;background:#edf1fa;color:#526079;font-size:12px;line-height:1.7}.next{margin-top:38px;padding:22px;border:1px solid #dbe2ef;border-radius:14px;background:#fff}.next b{font:400 22px Georgia,serif}.next p{color:#53617a;font-size:13px;line-height:1.7}.next a{color:#2056ff;font-size:13px;font-weight:700;text-decoration:none}.article-page footer{max-width:1080px;margin:auto;border-top:1px solid #e1e6ef;padding:22px 0 32px;display:flex;gap:20px}.article-page footer a{font-size:11px;color:#53617a;text-decoration:none}@media(max-width:620px){.article-page{padding:0 17px}.article-page header{padding:14px 0;align-items:flex-start;flex-direction:column}.article-page nav{gap:14px}.article-page article{padding-top:30px}.article-page section p,.article-page li{font-size:14px}}
      `}</style>
    </main>
  );
}
