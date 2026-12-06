'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import CommerceStore from './commerce-store';

type Offer = { name: string; category: string; description: string; status: 'Planned' | 'Enquiry' };
type Division = 'books' | 'business';

const books: Offer[] = [
  { name: 'Complete Civil Engineering Fundamentals', category: 'Engineering', description: 'Student and professional pathways: theory, worked examples, field practice, QA/QC and projects.', price: 499, status: 'Planned' },
  { name: 'Structural Analysis and Design Fundamentals', category: 'Engineering', description: 'Structural concepts, load paths, analysis methods, examples and review checklists.', price: 599, status: 'Planned' },
  { name: 'Revit Architecture: Beginner to Professional', category: 'Engineering', description: 'BIM learning guide with modelling workflows, examples and practice exercises.', price: 499, status: 'Planned' },
  { name: 'Civil 3D: Practical Road Design', category: 'Engineering', description: 'Survey data, surfaces, alignments, profiles, corridors and drawing production.', price: 599, status: 'Planned' },
  { name: 'GIS, ArcGIS Pro and QGIS Practical Guide', category: 'Engineering', description: 'Spatial data, mapping, geoprocessing, analysis and practical projects.', price: 499, status: 'Planned' },
  { name: 'Mechanical Engineering Fundamentals', category: 'Engineering', description: 'Mechanics, materials, thermodynamics, machine elements and worked problems.', price: 499, status: 'Planned' },
  { name: 'Electrical Systems Fundamentals', category: 'Engineering', description: 'Circuits, electrical machines, power systems, safety and calculations.', price: 499, status: 'Planned' },
  { name: 'Python Programming: Beginner to Practical', category: 'Technology & IT', description: 'Programming foundations, examples, projects, debugging and exercises.', price: 299, status: 'Planned' },
  { name: 'Artificial Intelligence and Machine Learning', category: 'Technology & IT', description: 'AI concepts, ML workflows, evaluation and responsible use.', price: 499, status: 'Planned' },
  { name: 'Cybersecurity Fundamentals', category: 'Technology & IT', description: 'Security principles, threat awareness, defensive practices and exercises.', price: 499, status: 'Planned' },
  { name: 'Full-Stack Software Development', category: 'Technology & IT', description: 'Web foundations, APIs, databases, testing, deployment and projects.', price: 599, status: 'Planned' },
  { name: 'Entrepreneurship and Business Management', category: 'Business & Finance', description: 'Business models, customer discovery, operations, strategy and templates.', price: 399, status: 'Planned' },
  { name: 'Practical Accounting and Bookkeeping', category: 'Business & Finance', description: 'Accounting principles, journal entries, statements and practice problems.', price: 399, status: 'Planned' },
  { name: 'Financial Management Fundamentals', category: 'Business & Finance', description: 'Budgeting, cash flow, financial analysis and decision-making examples.', price: 499, status: 'Planned' },
  { name: 'Digital Marketing: Practical Handbook', category: 'Business & Finance', description: 'Content, search, social media, campaigns, measurement and exercises.', price: 399, status: 'Planned' },
  { name: 'Modern Agriculture and Farm Management', category: 'Science & Environment', description: 'Crop planning, soil, water, farm operations and sustainable practices.', price: 299, status: 'Planned' },
  { name: 'Solar Energy Engineering Fundamentals', category: 'Science & Environment', description: 'PV components, sizing concepts, installation and maintenance principles.', price: 499, status: 'Planned' },
  { name: 'Mathematics, Physics and Chemistry Guides', category: 'Science & Environment', description: 'Structured guides with worked examples, revision and practice questions.', price: 199, status: 'Planned' },
  { name: 'Graphic Design and UI/UX Fundamentals', category: 'Creative Skills', description: 'Visual principles, design systems, interface patterns and portfolio exercises.', price: 399, status: 'Planned' },
  { name: 'Photography and Video Production', category: 'Creative Skills', description: 'Camera basics, lighting, composition, editing and production workflows.', price: 399, status: 'Planned' },
  { name: 'English Communication and Professional Writing', category: 'Languages & Humanities', description: 'Grammar, vocabulary, workplace communication and writing exercises.', price: 199, status: 'Planned' },
  { name: 'Research Methods and Academic Writing', category: 'Languages & Humanities', description: 'Research questions, source evaluation, methods, citations and ethical writing.', price: 299, status: 'Planned' },
];

const services: Offer[] = [
  { name: 'Quantity calculation and takeoff', category: 'Engineering & Construction', description: 'Measured quantities from supplied drawings and assumptions, with a calculation sheet.', price: 100, status: 'Enquiry' },
  { name: 'BOQ preparation', category: 'Engineering & Construction', description: 'Bill of quantities organized by agreed work sections, units and project information.', price: 300, status: 'Enquiry' },
  { name: 'Construction cost estimation', category: 'Engineering & Construction', description: 'Estimate structure, rate assumptions and cost summary for a defined scope.', price: 300, status: 'Enquiry' },
  { name: 'CAD drafting assistance', category: 'Engineering & Construction', description: 'Drafting from supplied sketches, dimensions and references; technical review required.', price: 300, status: 'Enquiry' },
  { name: 'Revit / BIM modelling support', category: 'Engineering & Construction', description: 'Scoped model development, schedules or coordination support.', price: 500, status: 'Enquiry' },
  { name: 'Civil 3D road design support', category: 'Engineering & Construction', description: 'Surface, alignment, profile and corridor workflow assistance.', price: 500, status: 'Enquiry' },
  { name: 'GIS mapping and spatial analysis', category: 'Engineering & Construction', description: 'Map preparation and spatial analysis using supplied or approved datasets.', price: 300, status: 'Enquiry' },
  { name: 'QA/QC, HSE and method statement documents', category: 'Engineering & Construction', description: 'Draft inspection checklists, method statements, registers and project documents.', price: 150, status: 'Enquiry' },
  { name: 'Website development', category: 'Software & Automation', description: 'Small website scope; hosting, domain, integrations and maintenance quoted separately.', price: 2000, status: 'Enquiry' },
  { name: 'Business website', category: 'Software & Automation', description: 'Multi-page responsive business website with agreed content and handover.', price: 5000, status: 'Enquiry' },
  { name: 'Web or mobile app prototype', category: 'Software & Automation', description: 'Prototype with defined screens, user flows and acceptance criteria.', price: 3000, status: 'Enquiry' },
  { name: 'Custom application development', category: 'Software & Automation', description: 'Scoped app build; features, integrations, hosting and support agreed first.', price: 10000, status: 'Enquiry' },
  { name: 'AI chatbot or agent prototype', category: 'Software & Automation', description: 'Bounded assistant workflow with defined knowledge, tools and evaluation.', price: 1000, status: 'Enquiry' },
  { name: 'Business workflow automation', category: 'Software & Automation', description: 'Automate a repetitive workflow with triggers, approvals and exception handling.', price: 1000, status: 'Enquiry' },
  { name: 'API integration', category: 'Software & Automation', description: 'Connect supported systems with documented data flow and error handling.', price: 500, status: 'Enquiry' },
  { name: 'Custom dashboard or spreadsheet system', category: 'Business & Finance', description: 'Scoped spreadsheet, dashboard, inventory, billing or reporting workflow.', price: 300, status: 'Enquiry' },
  { name: 'Business plan and market research', category: 'Business & Finance', description: 'Structured plan or market research report based on a defined brief.', price: 300, status: 'Enquiry' },
  { name: 'Financial model and budget', category: 'Business & Finance', description: 'Practical model with assumptions, formulas and scenario analysis.', price: 500, status: 'Enquiry' },
  { name: 'Logo, poster or social media design', category: 'Design & Media', description: 'Visual asset with dimensions, brand references and revision scope.', price: 100, status: 'Enquiry' },
  { name: 'Brand identity package', category: 'Design & Media', description: 'Logo direction, colour/type guidance and agreed brand collateral.', price: 1000, status: 'Enquiry' },
  { name: 'Presentation design', category: 'Design & Media', description: 'Slide structure and visual design based on supplied content or a brief.', price: 200, status: 'Enquiry' },
  { name: 'Video editing and short-form content', category: 'Design & Media', description: 'Editing from supplied footage; length, format, captions and revisions agreed.', price: 200, status: 'Enquiry' },
  { name: 'Research summary and literature review support', category: 'Research & Data', description: 'Research synthesis and citation checking; no fabricated references.', price: 150, status: 'Enquiry' },
  { name: 'Data cleaning and analysis', category: 'Research & Data', description: 'Clean and analyze supplied datasets with methods and limitations documented.', price: 200, status: 'Enquiry' },
  { name: 'Market and competitor analysis', category: 'Research & Data', description: 'Evidence-based market overview with sources, assumptions and research date.', price: 500, status: 'Enquiry' },
  { name: 'Professional letter or email', category: 'Documents & Communication', description: 'Tailored professional draft based on purpose, audience and key details.', price: 50, status: 'Enquiry' },
  { name: 'CV, resume and cover letter', category: 'Documents & Communication', description: 'Job application documents based on your real experience and target role.', price: 150, status: 'Enquiry' },
  { name: 'Proposal, report or tender document support', category: 'Documents & Communication', description: 'Drafting and formatting against supplied requirements and source material.', price: 200, status: 'Enquiry' },
  { name: 'Tutoring, practice questions and skills assessment', category: 'Education & Professional', description: 'Scoped learning session, practice pack or assessment; books are in Learn Skills.', price: 100, status: 'Enquiry' },
  { name: 'Farm, solar or environmental planning report', category: 'Agriculture & Industry', description: 'Planning and analysis support with assumptions and qualified review as needed.', price: 300, status: 'Enquiry' },
];

const buildLink = (item: Offer, division: Division) =>
  '/build?goal=' + encodeURIComponent(
    (division === 'books' ? 'I am interested in the planned AI-written book: ' : 'I need a non-book service: ') +
    item.name + '. Please clarify availability, deliverables, scope, limitations, total quote and delivery time before any payment.'
  );

export default function ShopPage() {
  const [division, setDivision] = useState<Division>('books');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const source = division === 'books' ? books : services;
  const categories = ['All', ...Array.from(new Set(source.map(item => item.category)))];
  const filtered = useMemo(() => source.filter(item =>
    (category === 'All' || item.category === category) &&
    (query.trim() === '' || (item.name + ' ' + item.description + ' ' + item.category).toLowerCase().includes(query.trim().toLowerCase()))
  ), [source, category, query]);
  const changeDivision = (next: Division) => { setDivision(next); setCategory('All'); setQuery(''); };

  return (
    <main className="shop-page">
      <header className="shop-nav"><Link href="/" className="shop-brand"><span>D</span><b>Dia4AI</b><small>One AI. Every Possibility.</small></Link><nav><Link href="/dia">Ask Dia</Link><Link href="/business">Business Space</Link><Link href="/learn">Learn Space</Link><Link href="/support">Support</Link><Link href="/login" className="shop-nav-cta">Sign in ↗</Link></nav></header>
      <section className="shop-hero"><p className="eyebrow">DIA4AI · TWO WAYS TO MOVE FORWARD</p><h1>Learn a skill.<br/><em>Get the work done.</em></h1><p>Choose an AI-written book to build knowledge, or ask Dia to help scope a real-world task. Books belong to Learn Skills. Every non-book product and service belongs to Do Business.</p><div className="shop-hero-actions"><a className="primary" href="#catalogue">Explore catalogue ↓</a><Link href="/dia" className="secondary">Tell Dia what you need ↗</Link></div><div className="shop-note">Catalogue status is shown on each item. Planned books are not purchasable; non-book work is enquiry-only until its fulfilment route and quote are confirmed.</div></section>
      <section className="shop-catalogue" id="catalogue">
        <div className="division-switch" role="tablist" aria-label="Choose catalogue division">
          <button type="button" role="tab" aria-selected={division === 'books'} className={division === 'books' ? 'active' : ''} onClick={() => changeDivision('books')}><span>01 · LEARN SKILLS</span><strong>AI-written books</strong><small>Knowledge, guides and workbooks</small></button>
          <button type="button" role="tab" aria-selected={division === 'business'} className={division === 'business' ? 'active' : ''} onClick={() => changeDivision('business')}><span>02 · DO BUSINESS</span><strong>Products &amp; services</strong><small>Everything except books</small></button>
        </div>
        <div className="catalogue-heading"><div><p className="eyebrow">{division === 'books' ? 'LEARN SKILLS · BOOK COLLECTION' : 'DO BUSINESS · SERVICE CATALOGUE'}</p><h2>{division === 'books' ? 'Build knowledge that works.' : 'Turn requirements into outcomes.'}</h2><p>{division === 'books' ? 'Books are planned for students, beginners and working professionals. Each title remains unavailable until a reviewed edition is published.' : 'Choose a service to request a scoped quote. Availability and fulfilment are confirmed before payment.'}</p></div><strong>{filtered.length} offerings</strong></div>
        <div className="shop-controls"><label className="shop-search"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder={division === 'books' ? 'Search Revit, Python, finance, agriculture…' : 'Search BOQ, website, design, reports…'} aria-label="Search catalogue"/></label><div className="shop-filters" aria-label="Filter by category">{categories.map(value => <button key={value} type="button" className={category === value ? 'active' : ''} onClick={() => setCategory(value)}>{value}</button>)}</div></div>
        <div className="shop-grid">{filtered.map(item => <article className="shop-card" key={item.name}><div className="shop-card-top"><span>{item.category}</span><small>{item.status === 'Planned' ? 'Planned · not purchasable' : 'Enquiry · confirm scope'}</small></div><h3>{item.name}</h3><p>{item.description}</p><div className="shop-card-bottom"><div><small>{division === 'books' ? 'Planned title' : 'Custom scope'}</small><strong>{division === 'books' ? 'Not yet available' : 'Quote required'}</strong></div><Link href={buildLink(item, division)}>{division === 'books' ? 'Ask Dia about this ↗' : 'Build this with Dia ↗'}</Link></div></article>)}</div>
        {filtered.length === 0 && <div className="shop-empty">No matching offerings. Try another search or choose “All”.</div>}
      </section>
      <CommerceStore />
      <section className="shop-process"><p className="eyebrow">HOW DIA4AI WORKS</p><h2>Clarity before commitment.</h2><div className="shop-steps"><article><b>01</b><h3>Choose your path</h3><p>Learn Skills is for AI-written books. Do Business is for all non-book work.</p></article><article><b>02</b><h3>Confirm the details</h3><p>We confirm edition or service scope, availability, deliverables, price and timing.</p></article><article><b>03</b><h3>Approve and receive</h3><p>Payment is requested only through an approved checkout after the order is confirmed.</p></article></div><p className="shop-disclaimer">Launch status: books are planned and not purchasable through this page. Business services are enquiry-only; automated checkout and order tracking are not enabled here. Do not send payment until an official order and payment flow is provided. AI-assisted engineering, legal, financial, medical and safety-related outputs require qualified review and are not professional certification.</p></section>
      <footer className="shop-footer"><div><b>Not sure where to start?</b><p>Tell Dia the outcome you want. Dia can guide you to a book or a non-book service that is actually available.</p></div><div className="shop-footer-actions"><Link href="/dia">Ask Dia</Link><Link href="/support">Customer support</Link><a href="https://wa.me/9779844430032" target="_blank" rel="noreferrer">WhatsApp ↗</a></div><small>© {new Date().getFullYear()} Dia4AI · One AI. Every Possibility.</small></footer>
      <style jsx>{`
        .shop-page{min-height:100vh;background:#0b1020;color:#eef3ff;font-family:Arial,Helvetica,sans-serif}a{color:inherit;text-decoration:none}
        .shop-nav{min-height:76px;max-width:1180px;margin:auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid rgba(190,210,255,.13)}
        .shop-brand{display:flex;align-items:center;gap:9px;font-size:17px}.shop-brand span{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(145deg,#65d9f5,#8279ff);color:#07101f;font-size:22px;font-weight:800}.shop-brand small{font-size:10px;color:#9eabc7;font-weight:400}.shop-nav nav{display:flex;gap:20px;align-items:center;flex-wrap:wrap;font-size:12px;color:#c3cee5}.shop-nav-cta{border:1px solid rgba(190,210,255,.22);border-radius:999px;padding:10px 15px}
        .shop-hero{max-width:1180px;margin:auto;padding:82px 24px 58px;background:radial-gradient(ellipse at 80% 20%,rgba(65,147,255,.17),transparent 46%)}.eyebrow{font-size:10px;letter-spacing:2px;color:#78d9f3;font-weight:800}.shop-hero h1{font:400 clamp(44px,7vw,76px)/1.02 Georgia,serif;letter-spacing:-.055em;margin:22px 0}.shop-hero h1 em{color:#78d9f3;font-style:normal}.shop-hero>p:not(.eyebrow){max-width:690px;color:#aab7d0;font-size:15px;line-height:1.85}.shop-hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}.shop-hero-actions a{padding:13px 19px;border-radius:999px;font-size:12px}.primary{background:#75dff5;color:#07101f}.secondary{border:1px solid rgba(190,210,255,.22)}.shop-note{margin-top:22px;color:#96a5c2;font-size:11px;line-height:1.7}
        .shop-catalogue,.shop-process{max-width:1180px;margin:auto;padding:38px 24px 70px}.division-switch{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:44px}.division-switch button{text-align:left;padding:20px 22px;border:1px solid rgba(190,210,255,.16);border-radius:17px;background:#111a30;color:#eef3ff;cursor:pointer;display:grid;gap:8px}.division-switch button.active{border-color:#69d8f5;background:linear-gradient(130deg,rgba(55,176,225,.16),rgba(113,105,255,.12))}.division-switch button span{font-size:9px;letter-spacing:1.7px;color:#7bdcf4;font-weight:800}.division-switch button strong{font:400 24px Georgia,serif}.division-switch button small{font-size:11px;color:#9eabc7}
        .catalogue-heading{display:flex;justify-content:space-between;align-items:end;gap:20px}.catalogue-heading h2,.shop-process h2{font:400 clamp(30px,4vw,44px)/1.1 Georgia,serif;margin:12px 0}.catalogue-heading p:not(.eyebrow){max-width:700px;color:#aab7d0;font-size:13px;line-height:1.7}.catalogue-heading>strong{font-size:12px;color:#78d9f3;white-space:nowrap}
        .shop-controls{margin:26px 0 22px}.shop-search{display:flex;align-items:center;gap:10px;border:1px solid rgba(190,210,255,.2);background:#111a30;border-radius:12px;padding:0 14px;max-width:600px}.shop-search span{font-size:22px;color:#78d9f3}.shop-search input{width:100%;padding:15px 0;background:transparent;border:0;outline:0;color:#eef3ff;font-size:13px}.shop-filters{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.shop-filters button{border:1px solid rgba(190,210,255,.17);border-radius:999px;padding:9px 13px;background:transparent;color:#b8c5df;font-size:11px;cursor:pointer}.shop-filters button.active{background:#75dff5;color:#07101f;border-color:#75dff5}
        .shop-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.shop-card{min-height:235px;padding:20px;border:1px solid rgba(190,210,255,.15);border-radius:17px;background:linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.012));display:flex;flex-direction:column}.shop-card-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.shop-card-top span{font-size:10px;color:#78d9f3}.shop-card-top small{font-size:9px;color:#f0c77b;border:1px solid rgba(240,199,123,.22);border-radius:999px;padding:5px 8px;text-align:right;max-width:145px}.shop-card h3{font:400 20px/1.2 Georgia,serif;margin:22px 0 9px}.shop-card>p{font-size:12px;color:#aab7d0;line-height:1.7;margin:0 0 22px}.shop-card-bottom{display:flex;justify-content:space-between;align-items:end;gap:12px;margin-top:auto;border-top:1px solid rgba(190,210,255,.12);padding-top:14px}.shop-card-bottom div{display:grid;gap:5px}.shop-card-bottom small{font-size:9px;color:#96a5c2}.shop-card-bottom strong{font-size:18px;color:#d9e8ff;font-weight:500}.shop-card-bottom a{font-size:10px;color:#83e1f7;border:1px solid rgba(117,223,245,.3);border-radius:999px;padding:9px 11px;white-space:nowrap}.shop-empty{padding:35px;text-align:center;color:#aab7d0;border:1px dashed rgba(190,210,255,.2);border-radius:14px}
        .shop-process{border-top:1px solid rgba(190,210,255,.12)}.shop-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:24px}.shop-steps article{padding:20px;border:1px solid rgba(190,210,255,.14);border-radius:16px;background:#10182c}.shop-steps b{color:#78d9f3;font-size:12px}.shop-steps h3{font:400 21px Georgia,serif}.shop-steps p,.shop-disclaimer{font-size:12px;color:#aab7d0;line-height:1.7}.shop-disclaimer{margin-top:25px;padding:14px 16px;border-left:2px solid #78d9f3;background:rgba(255,255,255,.025)}
        .shop-footer{max-width:1180px;margin:auto;padding:25px 24px 35px;border-top:1px solid rgba(190,210,255,.12);display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center}.shop-footer p{color:#aab7d0;font-size:12px}.shop-footer-actions{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:#83e1f7}.shop-footer>small{grid-column:1/-1;color:#8290ad;font-size:10px}
        @media(max-width:760px){.shop-nav{align-items:flex-start;flex-direction:column}.shop-nav nav{gap:14px}.shop-hero{padding-top:58px}.shop-grid{grid-template-columns:1fr 1fr}.shop-steps{grid-template-columns:1fr}.shop-footer{grid-template-columns:1fr}.shop-footer>small{grid-column:auto}}
        @media(max-width:560px){.shop-grid,.division-switch{grid-template-columns:1fr}.catalogue-heading{align-items:flex-start;flex-direction:column}.shop-card{min-height:205px}}
      `}</style>
    </main>
  );
}
