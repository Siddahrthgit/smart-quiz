const workSamples = [
  { id: '01', title: 'Engineering BOQ & estimate', type: 'ENGINEERING · SAMPLE PREVIEW', description: 'Turn project quantities and assumptions into a structured estimate that an engineer can review.', prompt: '5 km water supply pipeline', rows: [['HDPE pipe, 110 mm', '5,000 m', '—'], ['Excavation & backfill', '5,000 m', '—'], ['Valve chambers', '12 nos.', '—']], footer: 'Quantities shown are illustrative. Rates and specifications require project data.' },
  { id: '02', title: 'QA/QC inspection report', type: 'CONSTRUCTION · SAMPLE PREVIEW', description: 'Organize inspection observations, acceptance checks, evidence and follow-up actions.', prompt: 'RCC foundation inspection', rows: [['Rebar and cover', 'Verify', 'Pending'], ['Formwork alignment', 'Verify', 'Pending'], ['Pre-pour approval', 'Record', 'Pending']], footer: 'Example checklist only. Project ITP and approved drawings take precedence.' },
  { id: '03', title: 'Construction method statement', type: 'PROJECT DOCUMENT · SAMPLE PREVIEW', description: 'Build a clear method statement structure with sequence, resources, controls and hold points.', prompt: 'Pile foundation installation', rows: [['01', 'Pre-start checks', 'Documents'], ['02', 'Setting out & installation', 'Execution'], ['03', 'Inspection & records', 'QA/QC']], footer: 'A draft structure for review, not an approved construction procedure.' },
  { id: '04', title: 'Study guide & book', type: 'LEARNING · SAMPLE PREVIEW', description: 'Organize a topic into chapters, explanations, revision points and practice questions.', prompt: 'Civil engineering revision guide', rows: [['Chapter 01', 'Core concepts', 'Read'], ['Chapter 02', 'Worked examples', 'Practice'], ['Chapter 03', 'Quick revision', 'Review']], footer: 'Sample learning layout. Content should be checked against trusted references.' },
];

export default function WorkShowcase() {
  return (
    <section className="work-showcase" id="work-examples">
      <div className="work-showcase-heading">
        <div className="portal-eyebrow">SEE THE WORK, NOT JUST THE PROMISE</div>
        <h2>From a rough request to <span>a usable first draft.</span></h2>
        <p>Here are examples of the kinds of structured work you can ask Dia to help prepare. Open Dia with your own task, files and project details.</p>
      </div>
      <div className="work-showcase-grid">
        {workSamples.map((sample) => (
          <article className="work-sample-card" key={sample.id}>
            <div className="work-sample-topline"><span>{sample.type}</span><b>PREVIEW</b></div>
            <div className={`work-sample-paper work-sample-paper-${sample.id}`}>
              <div className="work-paper-brand"><span>D</span><small>DIA4AI / WORKSPACE</small></div>
              <div className="work-paper-kicker">{sample.prompt}</div>
              <div className="work-paper-title">{sample.title}</div>
              <div className="work-paper-rule" />
              <div className="work-paper-table">
                {sample.rows.map((row) => <div className="work-paper-row" key={row.join('-')}><span>{row[0]}</span><span>{row[1]}</span><b>{row[2]}</b></div>)}
              </div>
              <div className="work-paper-foot">{sample.footer}</div>
            </div>
            <div className="work-sample-copy"><h3>{sample.title}</h3><p>{sample.description}</p><a href="/dia">Start a similar task with Dia <span>↗</span></a></div>
          </article>
        ))}
      </div>
      <p className="work-showcase-disclaimer">These are illustrative interface previews, not customer deliverables or claims of completed project work. Final outputs depend on the information supplied and must be reviewed by the user.</p>
    </section>
  );
}
