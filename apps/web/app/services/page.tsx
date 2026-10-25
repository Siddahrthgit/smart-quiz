'use client';

import './catalogue.css';

import { useMemo, useState } from 'react';

const categories = [
  'General AI Assistant',
  'StudyPDF & Exam Preparation',
  'Document Intelligence',
  'Writing & Communication',
  'Research & Analysis',
  'IIA Business Services',
  'Review & Rewrite',
  'Civil Engineering & Construction',
  'Quantity Surveying & Cost Control',
  'Roads, Water & Infrastructure',
  'Solar & Renewable Energy',
  'Data, Spreadsheets & Reporting',
  'Marketing & Brand Growth',
  'Sales & Customer Service',
  'Websites, Software & Product Design',
  'Automation & Workflows',
  'Integrations & Knowledge Management',
  'Security, Privacy & Governance',
  'Finance, Operations & Administration',
  'Personalized Agents & Advanced Capabilities',
];

const actions = [
  'Answer questions about',
  'Explain concepts in',
  'Summarize information about',
  'Draft a plan for',
  'Create a checklist for',
  'Review a draft about',
  'Rewrite content about',
  'Compare options for',
  'Identify risks in',
  'Find missing information in',
  'Extract key points from',
  'Organize notes about',
  'Prepare a report on',
  'Generate ideas for',
  'Create a template for',
  'Build a step-by-step guide to',
  'Prepare a briefing on',
  'Create a decision matrix for',
  'Draft an email about',
  'Prepare meeting notes for',
  'Create a progress update for',
  'Build a task list for',
  'Prepare a quality checklist for',
  'Create a tracking sheet for',
  'Summarize requirements for',
  'Review consistency in',
  'Flag unclear wording in',
  'Identify assumptions in',
  'Suggest improvements to',
  'Prepare a comparison table for',
  'Create a glossary for',
  'Generate practice questions about',
  'Create revision notes for',
  'Prepare frequently asked questions about',
  'Build a workflow for',
  'Create a standard procedure for',
  'Prepare an implementation roadmap for',
  'Create a risk register for',
  'Define success measures for',
  'Prepare a cost summary for',
  'Organize source material for',
  'Create a data validation checklist for',
  'Prepare a handover pack for',
  'Create an audit checklist for',
  'Prepare a customer response about',
  'Draft a proposal for',
  'Create a training guide for',
  'Prepare an executive summary of',
  'Create a troubleshooting guide for',
  'Prepare next-step recommendations for',
];

const categoryDescriptions: Record<string, string> = {
  'General AI Assistant': 'Everyday questions, explanations, planning, and structured thinking.',
  'StudyPDF & Exam Preparation': 'Study materials, revision, quizzes, and exam practice.',
  'Document Intelligence': 'Extract, organize, compare, and summarize document information.',
  'Writing & Communication': 'Draft, edit, simplify, and adapt professional communication.',
  'Research & Analysis': 'Structure research, compare evidence, and prepare findings.',
  'IIA Business Services': 'Business workflow discovery, implementation planning, and reporting.',
  'Review & Rewrite': 'Improve clarity, structure, tone, and consistency of supplied content.',
  'Civil Engineering & Construction': 'Construction documentation and engineering support for professional review.',
  'Quantity Surveying & Cost Control': 'BOQs, quantities, cost tracking, and commercial documentation.',
  'Roads, Water & Infrastructure': 'Infrastructure records, inspection templates, and progress reporting.',
  'Solar & Renewable Energy': 'Renewable energy project records, checklists, and reporting.',
  'Data, Spreadsheets & Reporting': 'Organize data, prepare summaries, and plan reports.',
  'Marketing & Brand Growth': 'Brand messaging, campaigns, content, and performance planning.',
  'Sales & Customer Service': 'Customer communication, sales support, and service workflows.',
  'Websites, Software & Product Design': 'Product planning, user experience, documentation, and testing.',
  'Automation & Workflows': 'Workflow design, approvals, monitoring, and recovery planning.',
  'Integrations & Knowledge Management': 'Connected tools, internal knowledge, search, and governance.',
  'Security, Privacy & Governance': 'Security checklists, access boundaries, privacy, and AI governance.',
  'Finance, Operations & Administration': 'Operational records, budgets, finance summaries, and administration.',
  'Personalized Agents & Advanced Capabilities': 'Specialized assistants, reusable workflows, and future capabilities.',
};

const services = categories.flatMap((category, categoryIndex) =>
  actions.map((action, actionIndex) => ({
    id: categoryIndex * actions.length + actionIndex + 1,
    category,
    name: action + ' ' + category.toLowerCase(),
    description: categoryDescriptions[category],
    priceNpr: 150,
    status: 'Coming soon',
  })),
);

const pageSize = 25;
const contactBase = 'https://wa.me/9779844430032?text=';

export default function ServicesCataloguePage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return services.filter((service) =>
      (category === 'All categories' || service.category === category) &&
      (!normalized || service.name.toLowerCase().includes(normalized) ||
        service.category.toLowerCase().includes(normalized) ||
        service.description.toLowerCase().includes(normalized)),
    );
  }, [query, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function changeQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function changeCategory(value: string) {
    setCategory(value);
    setPage(1);
  }

  return (
    <main className="service-catalogue-page">
      <nav className="service-catalogue-nav">
        <a href="/" className="service-catalogue-brand">Integrated<span>IA</span></a>
        <a href="/">Back to IIA home</a>
      </nav>
      <header className="service-catalogue-hero">
        <p className="service-catalogue-eyebrow">THE IIA SERVICE CATALOGUE</p>
        <h1>Find the right AI service for your task.</h1>
        <p>Explore 1,000 planned service options across 20 categories. The standard target price is NPR 150 (about US$1.07) per use.</p>
        <div className="service-catalogue-stats">
          <div><strong>{services.length.toLocaleString()}</strong><span>catalogue listings</span></div>
          <div><strong>20</strong><span>categories</span></div>
          <div><strong>NPR 150 / US$1.07</strong><span>target price per use · approximate USD</span></div>
        </div>
      </header>

      <section className="service-catalogue-plans" aria-labelledby="service-catalogue-plans-title">
        <div className="service-catalogue-plans-heading">
          <p className="service-catalogue-eyebrow">CHOOSE HOW YOU PAY</p>
          <h2 id="service-catalogue-plans-title">Pay per task or choose monthly or annual access.</h2>
          <p>Choose the pricing model that fits how often you use IIA.</p>
        </div>
        <div className="service-catalogue-plans-grid">
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">FLEXIBLE</span>
            <h3>Pay per use</h3>
            <div className="service-catalogue-plan-price">NPR 150 <span>/ use</span></div><p className="service-catalogue-usd">About US$1.07 per use</p>
            <p>Pay for each available, clearly defined task.</p>
            <ul><li>No annual commitment</li><li>Choose individual services</li><li>See the task scope before payment</li></ul>
            <a href="#service-list">Browse individual services</a>
          </article>
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">MONTHLY OPTION</span>
            <h3>IIA Full Services</h3>
            <div className="service-catalogue-plan-price">NPR 1,000 <span>/ month</span></div>
            <p className="service-catalogue-usd">About US$7.14 per month</p>
            <p>A monthly plan intended to cover eligible IIA service categories as they become available.</p>
            <ul><li>One month of eligible service access</li><li>No NPR 150 charge per eligible task while active</li><li>Subject to fair-use limits and service availability</li></ul>
            <a href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%27m%20interested%20in%20the%20proposed%20NPR%201000%20monthly%20Full%20Services%20plan.%20Please%20confirm%20availability%2C%20limits%2C%20and%20terms." target="_blank" rel="noreferrer">Ask about monthly access ↗</a>
            <small>This is a proposed plan, not an active subscription. Checkout, monthly entitlements, renewals, and service coverage must be implemented and tested before sales begin.</small>
          </article>
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">MONTHLY OPTION</span>
            <h3>IIA Full Services</h3>
            <div className="service-catalogue-plan-price">NPR 1,000 <span>/ month</span></div>
            <p className="service-catalogue-usd">About US$7.14 per month</p>
            <p>A monthly plan intended to cover eligible IIA service categories as they become available.</p>
            <ul><li>One month of eligible service access</li><li>No NPR 150 charge per eligible task while active</li><li>Subject to fair-use limits and service availability</li></ul>
            <a href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%27m%20interested%20in%20the%20proposed%20NPR%201000%20monthly%20Full%20Services%20plan.%20Please%20confirm%20availability%2C%20limits%2C%20and%20terms." target="_blank" rel="noreferrer">Ask about monthly access ↗</a>
            <small>This is a proposed plan, not an active subscription. Checkout, monthly entitlements, renewals, and service coverage must be implemented and tested before sales begin.</small>
          </article>
          <article className="service-catalogue-plan service-catalogue-plan-featured">
            <span className="service-catalogue-plan-label">ANNUAL OPTION</span>
            <h3>IIA Full Services</h3>
            <div className="service-catalogue-plan-price">NPR 5,000 <span>/ year</span></div><p className="service-catalogue-usd">About US$35.70 per year (US$2.98/month equivalent)</p>
            <p>One annual plan intended to cover all eligible IIA service categories as they become available.</p>
            <ul><li>One year of eligible service access</li><li>Use available categories without paying NPR 150 for each task</li><li>Subject to fair-use limits and service availability</li></ul>
            <a href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%27m%20interested%20in%20the%20proposed%20NPR%205000%20annual%20Full%20Services%20plan.%20Please%20confirm%20availability%2C%20limits%2C%20and%20terms." target="_blank" rel="noreferrer">Ask about annual access ↗</a>
            <small>This is a proposed plan, not an active subscription. Checkout, annual entitlements, and service coverage must be implemented and tested before sales begin.</small>
          </article>
        </div>
      </section>

      <section className="service-catalogue-content" id="service-list">
        <div className="service-catalogue-notice" role="note">
          <strong>Availability and payment notice</strong>
          <p>The 1,000 listings are a roadmap, not 1,000 verified live tools. They are marked Coming Soon until the corresponding workflow is implemented and tested. Do not pay for a service marked Coming Soon. Online pay-per-use checkout and automatic credit delivery are not enabled by this catalogue.</p>
        </div>
        <div className="service-catalogue-filters">
          <label className="service-catalogue-search">
            <span>Search services</span>
            <input value={query} onChange={(event) => changeQuery(event.target.value)} placeholder="Search a task or category…" maxLength={120} />
          </label>
          <label className="service-catalogue-category">
            <span>Category</span>
            <select value={category} onChange={(event) => changeCategory(event.target.value)}>
              <option>All categories</option>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className="service-catalogue-results-head">
          <h2>{category === 'All categories' ? 'All service options' : category}</h2>
          <span>{filtered.length.toLocaleString()} results</span>
        </div>
        {visible.length ? <div className="service-catalogue-grid">
          {visible.map((service) => <article className="service-catalogue-card" key={service.id}>
            <div className="service-catalogue-card-meta"><span>#{String(service.id).padStart(4, '0')}</span><span className="service-catalogue-status">{service.status}</span></div>
            <p className="service-catalogue-card-category">{service.category}</p>
            <h3>{service.name}</h3>
            <p className="service-catalogue-description">{service.description}</p>
            <div className="service-catalogue-card-bottom">
              <div><strong>NPR 150 · ~US$1.07</strong><span>per use · proposed</span></div>
              <a href={contactBase + encodeURIComponent('Hello IIA, I would like to ask about service #' + service.id + ': ' + service.name + '. Please confirm availability and pricing before any payment.')} target="_blank" rel="noreferrer">Ask about service ↗</a>
            </div>
          </article>)}
        </div> : <div className="service-catalogue-empty">No services match that search. Try a different phrase or category.</div>}
        <div className="service-catalogue-pagination">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>Previous</button>
          <span>Page {Math.min(page, pageCount)} of {pageCount}</span>
          <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount}>Next</button>
        </div>
        <p className="service-catalogue-footnote">AI-generated outputs can be wrong. Engineering, financial, legal, security, and other high-impact work requires qualified human review. USD equivalents are estimates using approximately NPR 140 = US$1 and may change with exchange rates and payment fees. Actual availability and final pricing must be confirmed before launch.</p>
      </section>
      <footer className="service-catalogue-footer"><a href="/">IntegratedIA</a><span>Google Gemini remains the planned AI provider. StudyPDF remains a separate product.</span></footer>
    </main>
  );
}
