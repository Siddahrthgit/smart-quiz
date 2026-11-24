'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

type Item = {
  name: string;
  category: string;
  description: string;
  price: number;
  kind: 'Ready-made resource' | 'Custom service';
  image: string;
  imageAlt: string;
};

const items: Item[] = [
  { name: 'Study notes and learning documents', category: 'Study & learning', description: 'Structured notes, explanations, revision documents and learning resources. Ask support for the available titles and subjects.', price: 50, kind: 'Ready-made resource', image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Open books and study materials on a desk' },
  { name: 'Ready-made books and study guides', category: 'Study & learning', description: 'Browse available book and guide titles. Availability, edition and final price are confirmed before ordering.', price: 100, kind: 'Ready-made resource', image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1400&q=85', imageAlt: 'A collection of books' },
  { name: 'Exam question sets and practice packs', category: 'Study & learning', description: 'Request available question sets and practice packs by subject, level or syllabus. The current catalogue is confirmed by support.', price: 100, kind: 'Ready-made resource', image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Notebook and pen ready for exam preparation' },
  { name: 'Research and thesis reference packs', category: 'Research & writing', description: 'Ask for available research references, thesis templates and study materials. Academic work must remain your own.', price: 100, kind: 'Ready-made resource', image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Research notes and writing desk' },
  { name: 'Books and learning guides', category: 'Study & learning', description: 'Book and learning-guide writing or preparation, scoped to the requested subject and length.', price: 100, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Books arranged on a shelf' },
  { name: 'Exam question research', category: 'Study & learning', description: 'Research and organize practice or past-paper style questions for a specified subject and syllabus.', price: 100, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Student studying at a desk' },
  { name: 'Research and thesis support', category: 'Research & writing', description: 'Research organization, outlining, editing, formatting and document support. Final academic work must be reviewed and owned by the student.', price: 100, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Researcher working with notes and a laptop' },
  { name: 'Custom document preparation', category: 'Research & writing', description: 'Create or improve a structured document from your brief, source material and required format.', price: 100, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Professional reviewing documents at a desk' },
  { name: 'Website development', category: 'Digital development', description: 'Small website work from an agreed brief. Final scope, hosting and domain costs are confirmed separately.', price: 200, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Developer working on a website on a laptop' },
  { name: 'AutoCAD drawing service', category: 'Engineering', description: 'Drafting support from supplied dimensions, sketches and reference information. Engineering review remains required.', price: 200, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Architectural building plans and design workspace' },
  { name: 'Structural analysis support', category: 'Engineering', description: 'Calculation and documentation support based on agreed inputs and applicable design standards; not a substitute for licensed approval.', price: 250, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Modern structural architecture' },
  { name: 'Tender, bidding and construction documents', category: 'Engineering', description: 'Tender and bidding documentation, construction method statements, checklists and supporting project documents.', price: 300, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Commercial construction and engineering buildings' },
  { name: 'Complete project with drawings', category: 'Engineering', description: 'A scoped project documentation package with drawings and supporting schedules, subject to technical review.', price: 400, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Construction project site' },
  { name: 'Custom project dashboard', category: 'Digital development', description: 'A tailored dashboard concept or implementation, with features and data sources agreed before work starts.', price: 450, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Analytics dashboard on a computer screen' },
  { name: 'Application development', category: 'Digital development', description: 'A small application prototype or scoped development task. Hosting, integrations and ongoing maintenance are separate.', price: 500, kind: 'Custom service', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=85', imageAlt: 'Team collaborating on software development' },
];

const categories = ['All', 'Study & learning', 'Research & writing', 'Engineering', 'Digital development'];
const orderLink = (name: string) => 'https://wa.me/9779844430032?text=' + encodeURIComponent('Hello IIA, I would like to order: ' + name + '. Please confirm availability, exact scope, final price and delivery time before I pay.');

export default function ShopPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const filtered = useMemo(
    () => items.filter(item =>
      (category === 'All' || item.category === category) &&
      (query.trim() === '' || (item.name + ' ' + item.description + ' ' + item.category).toLowerCase().includes(query.trim().toLowerCase())),
    ),
    [query, category],
  );
  const activeItem = filtered[activeIndex];
  const goTo = (nextIndex: number) => {
    if (!filtered.length) return;
    setActiveIndex((nextIndex + filtered.length) % filtered.length);
  };

  return (
    <main className="shop-page">
      <header className="shop-nav">
        <Link href="/" className="shop-brand"><span>i</span><b>IIA</b><small>Integrated Intelligence Agent</small></Link>
        <nav aria-label="Marketplace navigation"><Link href="/workspace">Ask Dia</Link><Link href="/services">AI capabilities</Link><Link href="/business">Business</Link><Link href="/support">Support</Link><Link href="/login" className="shop-nav-cta">Sign in ↗</Link></nav>
      </header>

      <section className="shop-hero">
        <p className="eyebrow">IIA MARKETPLACE · AI SHOP</p>
        <h1>One useful service<br/><em>at a time.</em></h1>
        <p>Explore real listed resources and services through a focused visual showcase. Move one by one, review the starting price, and contact IIA to confirm the exact order before payment.</p>
        <div className="shop-hero-actions"><a className="primary" href="#showcase">Explore services ↓</a><Link href="/workspace" className="secondary">Ask Dia first ↗</Link></div>
        <div className="shop-note">Prices are starting prices in NPR, not final quotes. Availability and scope are confirmed before payment.</div>
      </section>

      <section className="shop-showcase" id="showcase" aria-label="One service at a time">
        <div className="showcase-heading">
          <div><p className="eyebrow">THE SERVICE COLLECTION</p><h2>Find your next solution.</h2></div>
          <span>{filtered.length} {filtered.length === 1 ? 'service' : 'services'} found</span>
        </div>
        <div className="shop-controls">
          <label className="shop-search"><span aria-hidden="true">⌕</span><input value={query} onChange={event => { setQuery(event.target.value); setActiveIndex(0); }} placeholder="Search books, AutoCAD, websites…" aria-label="Search services"/></label>
          <div className="shop-filters" aria-label="Filter by category">{categories.map(value => <button key={value} type="button" className={category === value ? 'active' : ''} aria-pressed={category === value} onClick={() => { setCategory(value); setActiveIndex(0); }}>{value}</button>)}</div>
        </div>

        {activeItem ? (
          <article className="service-slide" aria-live="polite">
            <div className="service-slide-image" role="img" aria-label={activeItem.imageAlt} style={{ backgroundImage: `linear-gradient(180deg,rgba(10,10,12,.02),rgba(10,10,12,.52)),url("${activeItem.image}")` }}>
              <span className="image-category">{activeItem.category}</span>
              <span className="image-counter">{String(activeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}</span>
            </div>
            <div className="service-slide-content">
              <div className="service-slide-meta"><span>{activeItem.kind}</span><span className="availability">Availability confirmed before order</span></div>
              <h3>{activeItem.name}</h3>
              <p>{activeItem.description}</p>
              <div className="service-slide-price"><span>Starting price</span><strong>NPR {activeItem.price.toLocaleString('en-IN')}</strong></div>
              <div className="service-slide-actions">
                <a className="request-button" href={orderLink(activeItem.name)} target="_blank" rel="noreferrer">Request this service <span>↗</span></a>
                <Link className="ask-button" href="/workspace">Ask Dia about it</Link>
              </div>
              <p className="payment-note">No online checkout is enabled for individual Shop orders yet. IIA will confirm the final scope and price, then provide the approved payment instructions. Do not pay an unconfirmed quote.</p>
            </div>
          </article>
        ) : <div className="shop-empty">No matching services. Try another search or choose “All”.</div>}

        <div className="showcase-navigation">
          <button type="button" onClick={() => goTo(activeIndex - 1)} disabled={filtered.length < 2}>← Previous</button>
          <div className="showcase-progress" aria-label={activeItem ? `Service ${activeIndex + 1} of ${filtered.length}` : 'No services'}>
            {filtered.map((item, index) => <button key={item.name} type="button" className={index === activeIndex ? 'current' : ''} onClick={() => setActiveIndex(index)} aria-label={`Show ${item.name}`} aria-current={index === activeIndex ? 'step' : undefined}/>)}
          </div>
          <button type="button" onClick={() => goTo(activeIndex + 1)} disabled={filtered.length < 2}>Next →</button>
        </div>
      </section>

      <section className="shop-process">
        <p className="eyebrow">HOW ORDERING WORKS</p><h2>Clear scope before payment.</h2>
        <div className="shop-steps"><article><b>01</b><h3>Choose</h3><p>Browse one service at a time and send your requirements.</p></article><article><b>02</b><h3>Confirm</h3><p>IIA confirms availability, deliverables, final price and timing.</p></article><article><b>03</b><h3>Pay and receive</h3><p>Use the payment instructions provided for the confirmed order. Work begins after payment and scope are agreed.</p></article></div>
        <p className="shop-disclaimer">Online checkout and automated order tracking for individual Shop orders are not enabled yet. The current Khalti checkout supports IIA Pro subscription payments only, not these one-time service orders.</p>
      </section>

      <footer className="shop-footer">
        <div><b>Need help choosing?</b><p>Ask Dia to help identify the right starting point. Human support confirms orders, payment instructions, revisions and delivery.</p></div>
        <div className="shop-footer-actions"><Link href="/workspace">Ask Dia</Link><Link href="/support">Customer support</Link><a href="https://wa.me/9779844430032" target="_blank" rel="noreferrer">WhatsApp ↗</a></div>
        <small>© {new Date().getFullYear()} IIA · Integrated Intelligence Agent</small>
      </footer>

      <style jsx>{`
        .shop-page{min-height:100vh;background:#100d0b;color:#f1ece4;font-family:Arial,Helvetica,sans-serif}
        a{color:inherit;text-decoration:none}.shop-nav{height:auto;min-height:76px;max-width:1180px;margin:auto;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid rgba(231,220,201,.13)}
        .shop-brand{display:flex;align-items:center;gap:9px;font-size:17px}.shop-brand span{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:linear-gradient(145deg,#cbbba1,#796957);color:#171310;font-size:24px}.shop-brand small{font-size:10px;color:#a9a096;font-weight:400}.shop-nav nav{display:flex;gap:22px;align-items:center;flex-wrap:wrap;font-size:12px;color:#c9c0b4}.shop-nav-cta{border:1px solid rgba(231,220,201,.22);border-radius:999px;padding:10px 15px}
        .eyebrow{font-size:10px;letter-spacing:2px;color:#c7b89e;font-weight:800}.shop-hero{max-width:1180px;margin:auto;padding:78px 24px 45px;background:radial-gradient(ellipse at 80% 20%,rgba(170,137,91,.14),transparent 45%)}.shop-hero h1{font:400 clamp(44px,7vw,76px)/1.02 Georgia,serif;letter-spacing:-.055em;margin:22px 0}.shop-hero h1 em{color:#cbbba1;font-style:normal}.shop-hero>p:not(.eyebrow){max-width:650px;color:#aaa196;font-size:15px;line-height:1.85}.shop-hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}.shop-hero-actions a{padding:13px 19px;border-radius:999px;font-size:12px}.primary{background:#cbbba1;color:#171310}.secondary{border:1px solid rgba(231,220,201,.22)}.shop-note{margin-top:20px;color:#9c9286;font-size:11px;line-height:1.7}
        .shop-showcase,.shop-process{max-width:1080px;margin:auto;padding:38px 24px 65px}.showcase-heading{display:flex;align-items:end;justify-content:space-between;gap:20px}.showcase-heading h2,.shop-process h2{font:400 clamp(30px,4vw,44px)/1.1 Georgia,serif;margin:10px 0}.showcase-heading>span{font-size:11px;color:#cbbba1;white-space:nowrap}.shop-controls{margin:20px 0 24px}.shop-search{display:flex;align-items:center;gap:10px;border:1px solid rgba(231,220,201,.2);background:#191511;border-radius:12px;padding:0 14px;max-width:560px}.shop-search span{font-size:22px;color:#cbbba1}.shop-search input{width:100%;padding:14px 0;background:transparent;border:0;outline:0;color:#f1ece4;font-size:13px}.shop-filters{display:flex;gap:8px;flex-wrap:wrap;margin-top:13px}.shop-filters button{border:1px solid rgba(231,220,201,.17);border-radius:999px;padding:9px 13px;background:transparent;color:#b9afa2;font-size:11px;cursor:pointer}.shop-filters button.active{background:#cbbba1;color:#171310;border-color:#cbbba1}
        .service-slide{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);overflow:hidden;border:1px solid rgba(231,220,201,.17);border-radius:24px;background:linear-gradient(145deg,#211b15,#15110e);box-shadow:0 26px 70px rgba(0,0,0,.25);min-height:430px}.service-slide-image{position:relative;min-height:430px;background-size:cover;background-position:center;display:flex;align-items:flex-start;justify-content:space-between;padding:18px}.image-category,.image-counter{padding:8px 11px;border-radius:999px;background:rgba(15,13,11,.72);backdrop-filter:blur(10px);font-size:10px;color:#f1ece4;border:1px solid rgba(255,255,255,.15)}.service-slide-content{padding:clamp(22px,4vw,42px);display:flex;flex-direction:column;justify-content:center}.service-slide-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:10px;color:#cbbba1}.availability{color:#9dba9c}.service-slide-content h3{font:400 clamp(26px,3.5vw,39px)/1.13 Georgia,serif;margin:18px 0 12px;letter-spacing:-.025em}.service-slide-content>p:not(.payment-note){color:#aaa196;font-size:13px;line-height:1.8;margin:0}.service-slide-price{display:flex;flex-direction:column;gap:5px;margin:23px 0 18px;padding-top:16px;border-top:1px solid rgba(231,220,201,.13)}.service-slide-price span{font-size:10px;color:#968b7e}.service-slide-price strong{font-size:25px;font-weight:500;color:#e0cfb3}.service-slide-actions{display:flex;gap:10px;flex-wrap:wrap}.service-slide-actions a{padding:12px 15px;border-radius:999px;font-size:11px;font-weight:700}.request-button{background:#cbbba1;color:#171310}.request-button span{margin-left:8px}.ask-button{border:1px solid rgba(231,220,201,.22);color:#e9dfd1}.payment-note{font-size:10px;line-height:1.65;color:#9b9185;margin:17px 0 0}.showcase-navigation{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:20px 0 0}.showcase-navigation>button{border:1px solid rgba(231,220,201,.2);border-radius:999px;background:#191511;color:#e9dfd1;padding:11px 16px;font-size:11px;cursor:pointer}.showcase-navigation>button:disabled{opacity:.35;cursor:not-allowed}.showcase-progress{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}.showcase-progress button{width:7px;height:7px;border:0;border-radius:999px;padding:0;background:#6c6257;cursor:pointer}.showcase-progress button.current{width:23px;background:#cbbba1}.shop-empty{padding:35px;text-align:center;color:#aaa196;border:1px dashed rgba(231,220,201,.2);border-radius:14px}
        .shop-process{border-top:1px solid rgba(231,220,201,.12)}.shop-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:24px}.shop-steps article{padding:20px;border:1px solid rgba(231,220,201,.14);border-radius:16px}.shop-steps b{color:#cbbba1;font-size:12px}.shop-steps h3{font:400 21px Georgia,serif}.shop-steps p,.shop-disclaimer{font-size:12px;color:#aaa196;line-height:1.7}.shop-disclaimer{margin-top:25px;padding:14px 16px;border-left:2px solid #c7b89e;background:rgba(255,255,255,.025)}
        .shop-footer{max-width:1080px;margin:auto;padding:25px 24px 35px;border-top:1px solid rgba(231,220,201,.12);display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center}.shop-footer p{color:#aaa196;font-size:12px;line-height:1.6}.shop-footer-actions{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:#d8c8af}.shop-footer>small{grid-column:1/-1;color:#82796e;font-size:10px}
        @media(max-width:760px){.shop-nav{align-items:flex-start;flex-direction:column}.shop-nav nav{gap:14px}.shop-hero{padding-top:55px}.service-slide{grid-template-columns:1fr}.service-slide-image{min-height:260px}.service-slide-content{padding:24px}.shop-steps{grid-template-columns:1fr}.shop-footer{grid-template-columns:1fr}.shop-footer>small{grid-column:auto}}
        @media(max-width:520px){.showcase-heading{align-items:flex-start;flex-direction:column}.shop-showcase,.shop-process{padding-left:16px;padding-right:16px}.shop-footer{padding-left:16px;padding-right:16px}.service-slide-image{min-height:220px}.showcase-navigation{gap:8px}.showcase-navigation>button{padding:10px 12px}.showcase-progress{gap:5px}}
      `}</style>
    </main>
  );
}
