'use client';

import './catalogue.css';
import { useMemo, useState } from 'react';

const capabilities = [
  { id: "IIA-0001", name: "General AI conversation", status: "Live", category: "Conversation", description: "Gemini-powered conversation through Dia and the IIA capability runtime." },
  { id: "IIA-0002", name: "PDF Study Assistant", status: "Planned", category: "Education", description: "Grounded question answering over uploaded study documents." },
  { id: "IIA-0003", name: "Quiz Generator", status: "Planned", category: "Education", description: "Generate structured exam questions and answer explanations." },
  { id: "IIA-0004", name: "Flashcard Builder", status: "Planned", category: "Education", description: "Create reusable revision flashcards from study material." },
  { id: "IIA-0005", name: "Study Planner", status: "Planned", category: "Education", description: "Build personalized study schedules and progress plans." },
  { id: "IIA-0006", name: "Mock Examination", status: "Planned", category: "Education", description: "Run timed practice exams and analyze weak areas." },
  { id: "IIA-0007", name: "Business Document Review", status: "Planned", category: "Business", description: "Review documents for omissions, contradictions, risks, and clarity." },
  { id: "IIA-0008", name: "Business Document Rewrite", status: "Planned", category: "Writing", description: "Rewrite business content while preserving supplied facts and commitments." },
  { id: "IIA-0009", name: "Proposal and Report Drafting", status: "Planned", category: "Writing", description: "Draft structured proposals and reports from supplied requirements." },
  { id: "IIA-0010", name: "Meeting-to-Actions", status: "Planned", category: "Productivity", description: "Turn meeting notes into decisions, owners, due dates, and open questions." },
  { id: "IIA-0011", name: "Spreadsheet Analysis", status: "Planned", category: "Business", description: "Analyze supported spreadsheet data and surface data-quality issues." },
];

const pageSize = 25;
const contactBase = 'https://wa.me/9779844430032?text=';

export default function ServicesCataloguePage() {
  const [query, setQuery] = useState('');
  const [subcategory, setSubcategory] = useState("All categories");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return capabilities.filter((capability) =>
      (subcategory === "All categories" || capability.category === subcategory) &&
      (!normalized || `${capability.id} ${capability.name} ${capability.category} ${capability.description}`.toLowerCase().includes(normalized)),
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
        <p className="service-catalogue-eyebrow">IIA CAPABILITIES</p>
        <h1>One intelligence system. Real capabilities.</h1>
        <p>IIA is no longer presented as a 1,000-service catalogue. Capabilities are added only when their implementation, permissions, verification, and delivery workflow are real.</p>
        <div className="service-catalogue-stats">
          <div><strong>{capabilities.length}</strong><span>registered capabilities</span></div>
          <div><strong>{capabilities.filter((item) => item.status === "Live").length}</strong><span>live capabilities</span></div>
          <div><strong>{capabilities.filter((item) => item.status === "Planned").length}</strong><span>planned capabilities</span></div>
        </div>
      </header>

      <section className="service-catalogue-plans" aria-labelledby="service-catalogue-plans-title">
        <div className="service-catalogue-plans-heading">
          <p className="service-catalogue-eyebrow">IIA PRICING</p>
          <h2 id="service-catalogue-plans-title">One IIA Pro plan.</h2>
          <p>Dia remains free. IIA Pro is the unified paid plan; available capabilities are governed by fair use, provider limits, safety controls, and actual implementation.</p>
        </div>
        <div className="service-catalogue-plans-grid">
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">FREE</span><h3>Dia</h3>
            <div className="service-catalogue-plan-price">Free</div>
            <p>General AI assistance and IIA guidance.</p>
            <ul><li>Gemini-powered Dia chat</li><li>Fair-use limits apply</li></ul><a href="/#dia">Ask Dia</a>
          </article>
          <article className="service-catalogue-plan service-catalogue-plan-featured">
            <span className="service-catalogue-plan-label">IIA PRO</span><h3>IIA Pro</h3>
            <div className="service-catalogue-plan-price">NPR 1,500 <span>/ 30 days</span></div>
            <p>One unified subscription for available IIA capabilities.</p>
            <ul><li>One plan, no Advanced tier</li><li>Available capabilities included</li><li>Fair-use, safety, quota and provider limits apply</li></ul>
            <a href="/business/review">Open Pro checkout</a>
          </article>
        </div>
      </section>

      <section className="service-catalogue-content" id="service-list">
        <div className="service-catalogue-notice" role="note">
          <strong>Capability status is truthful.</strong>
          <p>Planned capabilities are not executable and cannot be purchased. A capability becomes live only after its handler, policy, verification, tests, and delivery path exist.</p>
        </div>
        <div className="service-catalogue-filters">
          <label className="service-catalogue-search"><span>Search capabilities</span>
            <input value={query} onChange={(event) => changeQuery(event.target.value)} placeholder="Search by capability…" maxLength={120} />
          </label>
          <label className="service-catalogue-category"><span>Category</span>
            <select value={subcategory} onChange={(event) => changeSubcategory(event.target.value)}>
              <option>All categories</option>
              {[...new Set(capabilities.map((item) => item.category))].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className="service-catalogue-results-head">
          <h2>{subcategory === "All categories" ? "IIA Capabilities" : subcategory}</h2>
          <span>{filtered.length} results</span>
        </div>
        {visible.length ? <div className="service-catalogue-grid">
          {visible.map((capability) => <article className="service-catalogue-card" key={capability.id}>
            <div className="service-catalogue-card-meta"><span>{capability.id}</span><span className="service-catalogue-status">{capability.status}</span></div>
            <p className="service-catalogue-card-category">{capability.category}</p>
            <h3>{capability.name}</h3>
            <p className="service-catalogue-description">{capability.description}</p>
            <div className="service-catalogue-card-bottom">
              <div><strong>{capability.status === "Live" ? "Available" : "Not available yet"}</strong><span>{capability.status === "Live" ? "Executable through the IIA runtime" : "Implementation required before activation"}</span></div>
            </div>
          </article>)}
        </div> : <div className="service-catalogue-empty">No capabilities match that search.</div>}
        <div className="service-catalogue-pagination">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>Previous</button>
          <span>Page {Math.min(page, pageCount)} of {pageCount}</span>
          <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount}>Next</button>
        </div>
        <p className="service-catalogue-footnote">AI-generated outputs can be wrong. Engineering, financial, legal, security, and other high-impact work requires qualified human review.</p>
      </section>
      <footer className="service-catalogue-footer"><div><a href="/#privacy">Privacy Policy</a><a href="/#terms">Terms of Use</a><a href="/#refund">Refund Policy</a></div><a href="/">IIA</a><span>Google Gemini remains the planned AI provider. StudyPDF remains a separate product.</span></footer>
    </main>
  );
}
