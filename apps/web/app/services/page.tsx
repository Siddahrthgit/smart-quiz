'use client';

import './catalogue.css';
import { useMemo, useState } from 'react';

const subcategories = [
  'General AI Assistant', 'StudyPDF & Exam Preparation', 'Document Intelligence',
  'Writing & Communication', 'Research & Analysis', 'IIA Business Services',
  'Review & Rewrite', 'Civil Engineering & Construction', 'Quantity Surveying & Cost Control',
  'Roads, Water & Infrastructure', 'Solar & Renewable Energy', 'Data, Spreadsheets & Reporting',
  'Marketing & Brand Growth', 'Sales & Customer Service', 'Websites, Software & Product Design',
  'Automation & Workflows', 'Integrations & Knowledge Management', 'Security, Privacy & Governance',
  'Finance, Operations & Administration', 'Personalized Agents & Advanced Capabilities',
];

const actions = [
  'Answer questions about', 'Explain concepts in', 'Summarize information about',
  'Draft a plan for', 'Create a checklist for', 'Review a draft about',
  'Rewrite content about', 'Compare options for', 'Identify risks in',
  'Find missing information in', 'Extract key points from', 'Organize notes about',
  'Prepare a report on', 'Generate ideas for', 'Create a template for',
  'Build a step-by-step guide to', 'Prepare a briefing on', 'Create a decision matrix for',
  'Draft an email about', 'Prepare meeting notes for', 'Create a progress update for',
  'Build a task list for', 'Prepare a quality checklist for', 'Create a tracking sheet for',
  'Summarize requirements for', 'Review consistency in', 'Flag unclear wording in',
  'Identify assumptions in', 'Suggest improvements to', 'Prepare a comparison table for',
  'Create a glossary for', 'Generate practice questions about', 'Create revision notes for',
  'Prepare frequently asked questions about', 'Build a workflow for',
  'Create a standard procedure for', 'Prepare an implementation roadmap for',
  'Create a risk register for', 'Define success measures for', 'Prepare a cost summary for',
  'Organize source material for', 'Create a data validation checklist for',
  'Prepare a handover pack for', 'Create an audit checklist for',
  'Prepare a customer response about', 'Draft a proposal for',
  'Create a training guide for', 'Prepare an executive summary of',
  'Create a troubleshooting guide for', 'Prepare next-step recommendations for',
];

const descriptions: Record<string, string> = {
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

const services = subcategories.flatMap((subcategory, subcategoryIndex) =>
  actions.map((action, actionIndex) => ({
    id: subcategoryIndex * actions.length + actionIndex + 1,
    category: 'AI Services',
    subcategory,
    name: action + ' ' + subcategory.toLowerCase(),
    description: descriptions[subcategory],
    priceNpr: 150,
    status: 'Coming soon',
  })),
);

const pageSize = 25;
const contactBase = 'https://wa.me/9779844430032?text=';

export default function ServicesCataloguePage() {
  const [query, setQuery] = useState('');
  const [subcategory, setSubcategory] = useState('All subcategories');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return services.filter((service) =>
      (subcategory === 'All subcategories' || service.subcategory === subcategory) &&
      (!normalized || service.name.toLowerCase().includes(normalized) ||
        service.category.toLowerCase().includes(normalized) ||
        service.subcategory.toLowerCase().includes(normalized) ||
        service.description.toLowerCase().includes(normalized)),
    );
  }, [query, subcategory]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function changeQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function changeSubcategory(value: string) {
    setSubcategory(value);
    setPage(1);
  }

  return (
    <main className="service-catalogue-page">
      <nav className="service-catalogue-nav">
        <a href="/" className="service-catalogue-brand">Integrated<span>IA</span></a>
        <a href="/">Back to IIA home</a>
      </nav>

      <header className="service-catalogue-hero">
        <p className="service-catalogue-eyebrow">THE IIA AI SERVICES CATALOGUE</p>
        <h1>1,000 ways to put AI to work.</h1>
        <p>Browse 1,000 service listings grouped under one main category, AI Services, with 20 searchable subcategories. 0 are live as standalone tools today; the rest are planned or in development.</p>
        <div className="service-catalogue-stats">
          <div><strong>{services.length.toLocaleString()}</strong><span>service listings</span></div>
          <div><strong>{subcategories.length}</strong><span>subcategories</span></div>
          <div><strong>0</strong><span>live standalone tools</span></div>
        </div>
      </header>

      <section className="service-catalogue-plans" aria-labelledby="service-catalogue-plans-title">
        <div className="service-catalogue-plans-heading">
          <p className="service-catalogue-eyebrow">IIA PRICING</p>
          <h2 id="service-catalogue-plans-title">Choose a pricing option.</h2>
          <p>Expected price, confirmed at launch. Confirm service availability and final terms with IIA before paying.</p>
        </div>
        <div className="service-catalogue-plans-grid">
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">EXPECTED PRICE</span>
            <h3>Pay per use</h3>
            <div className="service-catalogue-plan-price">NPR 150 <span>/ task</span></div>
            <p>Request one available service at a time.</p>
            <ul><li>No recurring commitment</li><li>Ask about the task scope first</li><li>Pay only after availability is confirmed</li></ul>
            <a href="#service-list">Browse AI services</a>
          </article>
          <article className="service-catalogue-plan service-catalogue-plan-featured">
            <span className="service-catalogue-plan-label">EXPECTED PRICE</span>
            <h3>IIA Pro</h3>
            <div className="service-catalogue-plan-price">NPR 1,000 <span>/ month</span></div>
            <p>Expected monthly access to eligible IIA services as they become available.</p>
            <ul><li>One month of eligible service access</li><li>Usage subject to fair-use limits</li><li>Confirm coverage before purchase</li></ul>
            <a href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20please%20confirm%20the%20NPR%201000%20per%20month%20IIA%20Pro%20plan%2C%20service%20coverage%2C%20limits%2C%20and%20availability." target="_blank" rel="noreferrer">Ask about IIA Pro ↗</a>
            <small>Expected launch plan. Checkout, subscription entitlements, renewals, and included usage are not yet confirmed as implemented.</small>
          </article>
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">EXPECTED PRICE</span>
            <h3>IIA Pro Annual</h3>
            <div className="service-catalogue-plan-price">NPR 5,000 <span>/ year</span></div>
            <p>Expected annual access to eligible IIA services as they become available.</p>
            <ul><li>One year of eligible service access</li><li>Usage subject to fair-use limits</li><li>Confirm coverage before purchase</li></ul>
            <a href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20please%20confirm%20the%20NPR%205000%20per%20year%20IIA%20Pro%20plan%2C%20service%20coverage%2C%20limits%2C%20and%20availability." target="_blank" rel="noreferrer">Ask about annual access ↗</a>
            <small>Expected launch plan. Checkout and annual entitlements are not yet confirmed as implemented.</small>
          </article>
        </div>
      </section>

      <section className="service-catalogue-content" id="service-list">
        <div className="service-catalogue-notice" role="note">
          <strong>Important: catalogue listings are not all live tools</strong>
          <p>The 1,000 listings include planned task templates across 20 subcategories. 0 are live as standalone tools today; the rest are planned or in development. They remain marked Coming Soon until each workflow is implemented and tested. Do not pay for a Coming Soon listing. Online checkout and automatic service delivery are not enabled by this catalogue.</p>
        </div>
        <div className="service-catalogue-filters">
          <label className="service-catalogue-search">
            <span>Search AI services</span>
            <input value={query} onChange={(event) => changeQuery(event.target.value)} placeholder="Search by task or subcategory…" maxLength={120} />
          </label>
          <label className="service-catalogue-category">
            <span>Subcategory</span>
            <select value={subcategory} onChange={(event) => changeSubcategory(event.target.value)}>
              <option>All subcategories</option>
              {subcategories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className="service-catalogue-results-head">
          <h2>{subcategory === 'All subcategories' ? 'All AI Services' : subcategory}</h2>
          <span>{filtered.length.toLocaleString()} results</span>
        </div>
        {visible.length ? <div className="service-catalogue-grid">
          {visible.map((service) => <article className="service-catalogue-card" key={service.id}>
            <div className="service-catalogue-card-meta"><span>AI SERVICE #{String(service.id).padStart(4, '0')}</span><span className="service-catalogue-status">{service.status}</span></div>
            <p className="service-catalogue-card-category">{service.category} / {service.subcategory}</p>
            <h3>{service.name}</h3>
            <p className="service-catalogue-description">{service.description}</p>
            <div className="service-catalogue-card-bottom">
              <div><strong>NPR {service.priceNpr}</strong><span>per use · expected price</span></div>
              <a href={contactBase + encodeURIComponent('Hello IIA, I am asking about AI service #' + service.id + ': ' + service.name + '. Please confirm whether it is available and the final price before payment.')} target="_blank" rel="noreferrer">Ask about service ↗</a>
            </div>
          </article>)}
        </div> : <div className="service-catalogue-empty">No services match that search. Try a different phrase or subcategory.</div>}
        <div className="service-catalogue-pagination">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>Previous</button>
          <span>Page {Math.min(page, pageCount)} of {pageCount}</span>
          <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount}>Next</button>
        </div>
        <p className="service-catalogue-footnote">AI-generated outputs can be wrong. Engineering, financial, legal, security, and other high-impact work requires qualified human review. USD equivalents are not shown as fixed prices because exchange rates and fees change. Confirm actual availability, scope, and final price before purchase.</p>
      </section>
      <footer className="service-catalogue-footer"><div><a href="/#privacy">Privacy Policy</a><a href="/#terms">Terms of Use</a><a href="/#refund">Refund Policy</a></div><a href="/">IIA</a><span>Google Gemini remains the planned AI provider. StudyPDF remains a separate product.</span></footer>
    </main>
  );
}
