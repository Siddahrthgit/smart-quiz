import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Civil Engineering & Construction Resources | Dia4AI',
  description: 'Practical civil engineering and construction resources covering QA/QC documentation, inspection checklists, BOQ preparation and quantity estimation workflows.',
  alternates: { canonical: '/engineering' },
  openGraph: {
    title: 'Civil Engineering & Construction Resources | Dia4AI',
    description: 'Explore practical guides for construction quality documentation and quantity estimation.',
    url: 'https://dia4ai.com/engineering',
    type: 'website',
  },
};

const cards = [
  { href: '/engineering/qa-qc-documentation', title: 'Construction QA/QC documentation', description: 'Understand inspection requests, checklists, quality records, non-conformance reports and document control.' },
  { href: '/engineering/boq-quantity-estimation', title: 'BOQ and quantity estimation', description: 'Learn a traceable workflow for reading drawings, measuring quantities, recording assumptions and reviewing a BOQ.' },
];

export default function EngineeringResourcesPage() {
  return (
    <main style={{ minHeight: '100vh', background: '#f6f8f2', color: '#172b20', padding: '32px 20px 64px', fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <nav style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', borderBottom: '1px solid #dce6d9', paddingBottom: 18 }}>
          <Link href="/" style={{ color: '#176b45', fontWeight: 800, textDecoration: 'none' }}>DIA4AI</Link>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}><Link href="/learn">Learning</Link><Link href="/build">Plan a project</Link><Link href="/workspace">Ask Dia</Link></div>
        </nav>
        <header style={{ maxWidth: 780, padding: '62px 0 36px' }}>
          <p style={{ color: '#39734b', letterSpacing: '.15em', fontSize: 11, fontWeight: 800 }}>ENGINEERING · CONSTRUCTION · PRACTICAL GUIDES</p>
          <h1 style={{ font: '400 clamp(40px, 7vw, 66px)/1.04 Georgia, serif', letterSpacing: '-.045em', margin: '16px 0' }}>Clearer workflows for better construction documentation.</h1>
          <p style={{ color: '#586b5d', fontSize: 18, lineHeight: 1.8 }}>Explore practical learning resources for civil engineering and construction teams. Use them to understand the process, organize information and prepare work for competent technical review.</p>
        </header>
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16 }}>
          {cards.map((card) => <article key={card.href} style={{ background: '#fff', border: '1px solid #dce6d9', borderRadius: 18, padding: 24 }}>
            <p style={{ color: '#39734b', fontSize: 10, letterSpacing: '.12em', fontWeight: 800 }}>ENGINEERING RESOURCE</p>
            <h2 style={{ font: '400 28px/1.2 Georgia,serif' }}>{card.title}</h2>
            <p style={{ color: '#586b5d', lineHeight: 1.75 }}>{card.description}</p>
            <Link href={card.href} style={{ color: '#176b45', fontWeight: 700 }}>Read the guide →</Link>
          </article>)}
        </section>
        <aside style={{ marginTop: 22, border: '1px solid #d7e6d1', background: '#edf4e9', borderRadius: 14, padding: 20, color: '#405b48', lineHeight: 1.7 }}>
          <strong>Technical responsibility</strong>
          <p style={{ marginBottom: 0 }}>These resources are educational starting points, not approved project documents, engineering designs, contractual advice or substitutes for applicable codes, specifications and review by qualified professionals.</p>
        </aside>
      </div>
    </main>
  );
}
