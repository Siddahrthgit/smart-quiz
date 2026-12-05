import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Insights and Practical Guides | Dia4AI',
  description:
    'Original practical guides on project planning, engineering quality control and responsible use of AI in professional work.',
  alternates: { canonical: 'https://dia4ai.com/insights' },
};

const articles = [
  {
    slug: 'solar-pv-foundation-quality-control',
    category: 'Engineering · Quality control',
    readTime: '8 min read',
    title: 'A practical quality-control checklist for solar PV foundations',
    summary:
      'A field-focused sequence for checking foundation setting-out, reinforcement, concrete, embedded items, inspection records and handover evidence.',
  },
  {
    slug: 'turn-an-idea-into-a-clear-scope',
    category: 'Project planning',
    readTime: '6 min read',
    title: 'How to turn an unfinished idea into a clear scope of work',
    summary:
      'A repeatable way to define the outcome, deliverables, assumptions, exclusions, acceptance criteria, budget and next decision.',
  },
  {
    slug: 'responsible-ai-for-engineering-work',
    category: 'AI · Professional practice',
    readTime: '7 min read',
    title: 'Using AI in engineering work without outsourcing professional judgment',
    summary:
      'A practical review workflow for checking AI-generated calculations, method statements, reports and technical documents before use.',
  },
];

export default function InsightsPage() {
  return (
    <main className="insights">
      <header className="top">
        <Link href="/" className="brand"><span>D</span><b>Dia4AI</b></Link>
        <nav aria-label="Main navigation">
          <Link href="/shop">Explore Our Collection</Link>
          <Link href="/build">Have an Idea? Build It.</Link>
          <Link href="/support">Support</Link>
        </nav>
      </header>
      <section className="intro">
        <p className="eyebrow">DIA4AI · INSIGHTS</p>
        <h1>Practical knowledge for <em>work that matters.</em></h1>
        <p>
          Clear, useful guides for people planning projects, managing quality,
          learning new skills and deciding where AI can help. We explain the
          process, identify limitations and distinguish a useful first draft
          from work that still needs professional review.
        </p>
      </section>
      <section className="articles" aria-label="Published guides">
        {articles.map((article, index) => (
          <article className="article" key={article.slug}>
            <div className="meta"><span>{article.category}</span><span>{article.readTime}</span></div>
            <h2><Link href={`/insights/${article.slug}`}>{article.title}</Link></h2>
            <p>{article.summary}</p>
            <Link className="read" href={`/insights/${article.slug}`}>Read the guide <span>↗</span></Link>
            <span className="number">0{index + 1}</span>
          </article>
        ))}
      </section>
      <footer>
        <span>Dia4AI · One AI. Every Possibility.</span>
        <div><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/support">Contact</Link></div>
      </footer>
      <style jsx>{`
        :global(body){margin:0;background:#f7f8fb;color:#15213b;font-family:Arial,Helvetica,sans-serif}
        .insights{min-height:100vh;padding:0 24px}.top{max-width:1080px;margin:auto;min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e3e7ef;gap:20px}.brand{display:flex;align-items:center;gap:10px;color:#14213d;text-decoration:none}.brand span{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:#2056ff;color:white;font-weight:800}.top nav,.top nav a{display:flex;gap:22px;color:#33415d;text-decoration:none;font-size:12px}.intro{max-width:850px;margin:0 auto;padding:74px 0 48px}.eyebrow{font-size:10px;letter-spacing:2px;font-weight:800;color:#2056ff}.intro h1{font:400 clamp(40px,6vw,64px)/1.05 Georgia,serif;letter-spacing:-2px;margin:18px 0}.intro h1 em{font-style:normal;color:#2056ff}.intro>p:last-child{max-width:690px;color:#526079;font-size:15px;line-height:1.85}.articles{max-width:850px;margin:0 auto 80px;border-top:1px solid #dfe4ed}.article{position:relative;padding:28px 100px 28px 0;border-bottom:1px solid #dfe4ed}.meta{display:flex;gap:14px;color:#68758b;font-size:10px;letter-spacing:.5px}.article h2{font:400 27px/1.2 Georgia,serif;margin:14px 0 9px}.article h2 a{color:#15213b;text-decoration:none}.article p{max-width:660px;color:#56627a;font-size:13px;line-height:1.8}.read{display:inline-flex;gap:12px;margin-top:8px;color:#2056ff;font-size:12px;font-weight:700;text-decoration:none}.number{position:absolute;right:10px;top:34px;color:#c5ccda;font:400 32px Georgia,serif}footer{max-width:1080px;margin:auto;padding:22px 0 35px;border-top:1px solid #e3e7ef;display:flex;justify-content:space-between;gap:20px;color:#65718a;font-size:11px}footer div{display:flex;gap:18px}footer a{color:#526079;text-decoration:none}
        @media(max-width:640px){.insights{padding:0 18px}.top{align-items:flex-start;padding:16px 0;flex-direction:column}.top nav{gap:14px;flex-wrap:wrap}.intro{padding:52px 0 32px}.article{padding-right:42px}.article h2{font-size:23px}.number{right:0;font-size:23px}footer{flex-direction:column}}
      `}</style>
    </main>
  );
}
