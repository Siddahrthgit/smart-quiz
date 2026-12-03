'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';

type Answer = { reply?: string; message?: string };

const fields = ['Engineering', 'Business & Management', 'Education & Study', 'Research & Writing', 'Software & Digital Products', 'Design & Creative', 'Other'];

const catalogueSnapshot = [
  'Study notes and learning documents — Study & learning — contents and sample availability must be confirmed',
  'Ready-made books and study guides — Study & learning — title, edition and contents must be confirmed',
  'Exam question sets and practice packs — Study & learning — syllabus and answer-key availability must be confirmed',
  'Research and thesis reference packs — Research & writing — source scope and permitted use must be confirmed',
  'Books and learning guides — Study & learning — custom scope and length must be confirmed',
  'Exam question research — Study & learning — subject and syllabus must be confirmed',
  'Research and thesis support — Research & writing — academic integrity boundaries apply',
  'Custom document preparation — Research & writing — source material and output format must be confirmed',
  'Website development — Digital development — features, hosting and integrations must be confirmed',
  'Civil QA/QC Workbench — Engineering — inspection, checklist, observation and QA/QC workflow',
  'Structural Design Workbench — Engineering — structural inputs, calculations and review records',
  'Geotechnical Engineering Workbench — Engineering — soil, foundation and geotechnical reporting workflow',
  'Highway & Transportation Workbench — Engineering — road, traffic and pavement workflow',
  'Water Resources & Hydraulics Workbench — Engineering — hydrology, hydraulics and drainage workflow',
  'Surveying & Geomatics Workbench — Engineering — survey observations, coordinates and GIS workflow',
  'Mechanical Design Workbench — Engineering — mechanical design and calculation workflow',
  'Electrical Design Workbench — Engineering — load, circuit and equipment workflow',
  'Software Engineering Workbench — Engineering — requirements, architecture and testing workflow',
  'Renewable Energy & Solar Workbench — Engineering — solar sizing, layout and QA/QC workflow',
  'Chemical & Process Engineering Workbench — Engineering — process and balance workflow',
  'Industrial & Manufacturing Workbench — Engineering — production, quality and improvement workflow',
  'Automotive Engineering Workbench — Engineering — vehicle systems and diagnostics workflow',
  'Aerospace Engineering Workbench — Engineering — requirements and verification workflow',
  'Petroleum & Mining Engineering Workbench — Engineering — field and production workflow',
  'Agricultural Engineering Workbench — Engineering — irrigation and farm engineering workflow',
  'Biomedical Engineering Workbench — Engineering — device requirements and verification workflow',
  'Marine & Ocean Engineering Workbench — Engineering — marine design and documentation workflow',
  'BIM, CAD & CAE Workbench — Engineering — model, drawing and coordination workflow',
  'Business Planning Workbench — Business & Management — planning, research, budgets and execution',
  'Tender & Proposal Workbench — Business & Management — requirements, compliance and submissions',
  'Business Finance & Budget Workbench — Business & Management — budgets, costs and reporting',
  'Study & Learning Workbench — Education & Study — notes, examples, practice and revision',
  'Exam Preparation Workbench — Education & Study — syllabus, practice and revision',
  'Research & Writing Workbench — Research & Writing — sources, evidence, outlines and drafting',
  'Software Product Workbench — Software & Digital Products — product requirements through testing',
  'Dashboard & Analytics Workbench — Software & Digital Products — KPIs, data and dashboards',
  'Design & Creative Workbench — Design & Creative — briefs, concepts and delivery',
  'Presentation Builder Workbench — Design & Creative — storyline, slides and review',
  'Custom Application Build — Software & Digital Products — scoped custom app development',
].join('\\n');

export default function BuildWithDiaPage() {
  const [goal, setGoal] = useState('');
  const [field, setField] = useState('Engineering');
  const [details, setDetails] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('goal');
    if (initial) setGoal(initial);
  }, []);

  async function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!goal.trim() || busy) return;
    setBusy(true);
    setError('');
    setReply('');
    const prompt = [
      'Help me scope this project for Dia4AI. Do not claim that a product, service, sample, integration, or delivery capability exists unless it is verified in the current product catalogue or system.',
      'Start by restating the desired outcome. Separate confirmed catalogue items from proposed custom work. For each suggested item, explain why it is needed, what is known about its deliverables, and what still needs confirmation.',
      'Treat the requested solution as a product/app where appropriate. Build a phased execution plan covering requirements, UX/workflow, architecture, implementation, testing and QA/QC against the stated requirements. Identify dependencies and risks and provide a transparent budget structure. Do not disclose a price during exploration or invent fixed quotes, taxes, delivery dates, or payment terms. Mark the amount as quote required and ensure the complete price is presented for customer approval before checkout. If you suggest milestone payments, label them as a proposal requiring agreement, not an enabled checkout feature. Do not request payment at this stage.',
      'Verified current catalogue snapshot (no public prices; confirm scope and capabilities):\\n' + catalogueSnapshot,
      'Project goal: ' + goal.trim(),
      'Field: ' + field,
      'Additional details: ' + (details.trim() || 'None supplied'),
    ].join('\n');
    try {
      const response = await fetch('/api/dia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: prompt }) });
      const data = await response.json().catch(() => ({})) as Answer;
      if (!response.ok) throw new Error(typeof data.message === 'string' ? data.message : 'Dia could not prepare a plan. Please try again.');
      setReply(typeof data.reply === 'string' && data.reply.trim() ? data.reply : 'Dia returned an empty response.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Dia could not connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="build-page">
      <header className="build-nav"><Link href="/" className="brand"><span>D</span><b>Dia4AI</b></Link><nav><Link href="/shop">Explore collection</Link><Link href="/dia">Ask Dia</Link></nav></header>
      <section className="build-hero"><p className="eyebrow">HAVE AN IDEA? BUILD IT.</p><h1>Start with your goal.<br/><em>Dia helps shape the plan.</em></h1><p>Describe what you want to achieve. Dia will help organize the scope, relevant catalogue options, questions, budget structure and next steps. Generate a first-draft plan quickly. This is planning only; no payment is taken here.</p></section>
      <div className="build-layout">
        <form className="build-form" onSubmit={createPlan}>
          <div className="form-title"><span>01</span><div><b>Start your app</b><small>Tell Dia what you want to build. It will turn the idea into a build specification.</small></div></div>
          <label htmlFor="goal">What do you want to accomplish? <i>Required</i></label>
          <textarea id="goal" required value={goal} onChange={e => setGoal(e.target.value)} maxLength={3000} rows={5} placeholder="Example: I need a complete tender document package for a small building project, including the required schedules and supporting documents."/>
          <label htmlFor="field">Which field is this for?</label>
          <select id="field" value={field} onChange={e => setField(e.target.value)}>{fields.map(item => <option key={item}>{item}</option>)}</select>
          
          <label htmlFor="details">Anything else Dia should know? <small>Optional</small></label>
          <textarea id="details" value={details} onChange={e => setDetails(e.target.value)} maxLength={2000} rows={3} placeholder="Location, standards, audience, file formats, existing materials or constraints…"/>
          <button type="submit" disabled={!goal.trim() || busy}>{busy ? 'Dia is designing your build…' : 'Start building with Dia ↗'}</button>
          <p className="privacy-note">Your details are sent to Dia to prepare this response. Do not include passwords, payment-card details or other secrets.</p>
        </form>
        <aside className="build-aside"><p className="eyebrow">WHAT DIA SHOULD RETURN</p><ol><li><b>Goal and scope</b><span>What outcome is being requested and what is included.</span></li><li><b>Product and work list</b><span>Relevant catalogue items separated from custom work that needs a quote.</span></li><li><b>Budget and quote status</b><span>No price during exploration; identify quote-required work and unknowns.</span></li><li><b>Build, test and QA/QC roadmap</b><span>Requirements, design, development, testing, QA/QC checks and acceptance evidence.</span></li></ol><div className="notice">Dia must not invent availability, samples, fixed prices or delivery promises. Confirmed details come before payment.</div><Link href="/shop">Browse current catalogue ↗</Link></aside>
      </div>
      {error ? <p className="build-error" role="alert">{error}</p> : null}
      <section className="builder-steps"><article><b>01</b><span>Understand</span><small>Requirements and outcome</small></article><article><b>02</b><span>Design</span><small>UX, workflow and architecture</small></article><article><b>03</b><span>Build</span><small>Implementation and integration</small></article><article><b>04</b><span>Test</span><small>Tests, QA/QC and acceptance</small></article></section>
      {reply ? <section className="plan-result"><div className="eyebrow">BUILD SPECIFICATION</div><h2>Dia has shaped the first build</h2><div className="plan-text">{reply}</div><div className="plan-actions"><button onClick={() => window.print()}>Save build specification</button><Link href="/support">Confirm scope ↗</Link></div></section> : null}
      <footer className="build-footer"><Link href="/">← Back to Dia4AI</Link><span>Planning is not a quote or a confirmed order.</span></footer>
      <style jsx>{`
:global(*){box-sizing:border-box}:global(body){margin:0;background:#f5f8ff;color:#102044;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
.build-page{min-height:100vh;background:linear-gradient(180deg,#f8fbff,#fff 48%,#f5f8ff);padding-bottom:35px}.build-nav{max-width:1160px;margin:auto;padding:18px 24px;border-bottom:1px solid #dfe7f5;display:flex;justify-content:space-between;align-items:center}.brand{display:flex;align-items:center;gap:10px;color:#102044;text-decoration:none}.brand span{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(135deg,#2056ff,#7b2cf5);color:#fff;font:800 23px Inter,sans-serif;box-shadow:0 8px 24px #2056ff25}.brand b{font-size:15px}.build-nav nav{display:flex;gap:22px;font-size:11px;color:#50617e}.build-nav a{text-decoration:none}
.build-hero{max-width:1160px;margin:auto;padding:65px 24px 35px}.eyebrow{font-size:10px;letter-spacing:2px;color:#51688e;font-weight:850}.build-hero h1{font:750 clamp(40px,6vw,64px)/1.05 Inter,sans-serif;letter-spacing:-2px;margin:18px 0;color:#102044}.build-hero h1 em{font-style:normal;background:linear-gradient(90deg,#2056ff,#7b2cf5,#13d8ff);-webkit-background-clip:text;background-clip:text;color:transparent}.build-hero>p:last-child{max-width:700px;color:#65738d;font-size:13px;line-height:1.85}
.build-layout{max-width:1160px;margin:auto;padding:0 24px;display:grid;grid-template-columns:1.35fr .75fr;gap:18px;align-items:start}.build-form,.build-aside{border:1px solid #dce5f2;border-radius:17px;background:#fff;padding:24px;box-shadow:0 14px 40px #244d890b}.form-title{display:flex;gap:12px;align-items:center;padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #e4eaf4}.form-title>span{color:#2056ff;font-size:12px}.form-title div{display:grid;gap:4px}.form-title b{font:750 21px Inter,sans-serif;color:#17305e}.form-title small{font-size:10px;color:#7a879c}
label{display:block;margin:17px 0 8px;font-size:11px;font-weight:800;color:#243b68}label i,label small{font-style:normal;font-weight:400;color:#71809a;margin-left:6px;font-size:9px}.build-form textarea,.build-form select{width:100%;border:1px solid #d7e1ef;border-radius:9px;background:#f9fbff;color:#102044;padding:12px;font:12px/1.7 inherit;outline:none}.build-form textarea:focus,.build-form select:focus{border-color:#2056ff;box-shadow:0 0 0 3px #2056ff12}.build-form textarea{resize:vertical}.build-form button{width:100%;margin-top:20px;padding:14px;border:0;border-radius:9px;background:linear-gradient(90deg,#2056ff,#7b2cf5);color:#fff;font-size:12px;font-weight:850;cursor:pointer;box-shadow:0 10px 25px #2056ff25}.build-form button:disabled{opacity:.5;cursor:not-allowed}.privacy-note{font-size:9px;color:#8792a6;line-height:1.6}
.build-aside{position:sticky;top:16px}.build-aside ol{padding:0;margin:22px 0;list-style:none;display:grid;gap:20px}.build-aside li{display:grid;gap:5px}.build-aside li>b{font-size:12px;color:#213b6d}.build-aside li>span{font-size:10px;color:#71809a;line-height:1.6}.notice{padding:13px;border-left:3px solid #7b2cf5;background:#f2f0ff;color:#65708a;font-size:10px;line-height:1.7}.build-aside>a{display:block;margin-top:20px;color:#2056ff;font-size:11px;text-decoration:none}
.build-error,.plan-result{max-width:1112px;margin:20px auto;padding:0 24px}.build-error{color:#b42318;font-size:12px}.plan-result{padding:24px;border:1px solid #cbd7ee;border-radius:16px;background:#fff;box-shadow:0 14px 40px #244d890b}.plan-result h2{font:750 28px Inter,sans-serif;color:#17305e;margin:12px 0 20px}.plan-text{white-space:pre-wrap;color:#53627d;font-size:13px;line-height:1.85}.plan-actions{display:flex;gap:15px;align-items:center;margin-top:22px}.plan-actions button{padding:10px 14px;border:1px solid #bfcce3;border-radius:8px;background:#fff;color:#24417a}.plan-actions a{color:#2056ff;font-size:11px;text-decoration:none}.build-footer{max-width:1160px;margin:30px auto 0;padding:20px 24px;border-top:1px solid #dfe7f5;display:flex;justify-content:space-between;color:#7b879b;font-size:10px}.build-footer a{color:#2056ff;text-decoration:none}
@media(max-width:760px){.build-layout{grid-template-columns:1fr;padding:0 14px}.build-hero{padding:48px 18px 28px}.build-form,.build-aside{padding:19px}.build-aside{position:static}.build-footer{padding:18px;gap:14px;flex-wrap:wrap}}
`}</style>
    </main>
  );
}
