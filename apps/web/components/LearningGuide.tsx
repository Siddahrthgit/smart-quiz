import Link from 'next/link';

type GuideSection = {
  heading: string;
  paragraphs: string[];
  steps?: string[];
};

type LearningGuideProps = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: GuideSection[];
  takeaway: string;
  cta: string;
};

export default function LearningGuide({ eyebrow, title, intro, sections, takeaway, cta }: LearningGuideProps) {
  return (
    <main style={{ minHeight: '100vh', background: '#f6f8f2', color: '#172b20', padding: '28px 20px 64px', fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <nav style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', borderBottom: '1px solid #dce6d9', paddingBottom: 18 }}>
          <Link href="/learn" style={{ color: '#176b45', fontWeight: 800, textDecoration: 'none' }}>DIA4AI LEARNING</Link>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <Link href="/">Home</Link><Link href="/workspace">Ask Dia</Link><Link href="/learn">Learning workspace</Link>
          </div>
        </nav>
        <header style={{ padding: '58px 0 34px', maxWidth: 790 }}>
          <p style={{ color: '#39734b', letterSpacing: '.16em', fontSize: 11, fontWeight: 800 }}>{eyebrow}</p>
          <h1 style={{ font: '400 clamp(40px, 7vw, 66px)/1.04 Georgia, serif', letterSpacing: '-.045em', margin: '16px 0 18px' }}>{title}</h1>
          <p style={{ color: '#586b5d', fontSize: 18, lineHeight: 1.8, margin: 0 }}>{intro}</p>
        </header>
        <article style={{ background: '#fff', border: '1px solid #dce6d9', borderRadius: 20, padding: 'clamp(22px, 5vw, 42px)' }}>
          {sections.map((section, index) => (
            <section key={section.heading} style={{ padding: '0 0 26px', marginBottom: 26, borderBottom: index === sections.length - 1 ? '0' : '1px solid #e8eee5' }}>
              <h2 style={{ font: '400 clamp(23px, 4vw, 30px)/1.2 Georgia, serif', margin: '0 0 14px' }}>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph} style={{ color: '#536457', lineHeight: 1.85, margin: '0 0 13px' }}>{paragraph}</p>)}
              {section.steps ? <ol style={{ color: '#536457', lineHeight: 1.9, paddingLeft: 22 }}>{section.steps.map((step) => <li key={step} style={{ paddingLeft: 5, marginBottom: 7 }}>{step}</li>)}</ol> : null}
            </section>
          ))}
          <aside style={{ background: '#edf4e9', border: '1px solid #d7e6d1', borderRadius: 14, padding: 20 }}>
            <strong style={{ color: '#205b3b' }}>Key takeaway</strong>
            <p style={{ color: '#405b48', lineHeight: 1.75, margin: '8px 0 0' }}>{takeaway}</p>
          </aside>
        </article>
        <section style={{ marginTop: 24, background: '#173e2b', color: '#f5f8f1', borderRadius: 20, padding: '28px clamp(22px, 5vw, 36px)' }}>
          <p style={{ color: '#b8d8b9', fontSize: 11, letterSpacing: '.16em', fontWeight: 800 }}>PUT THE METHOD INTO PRACTICE</p>
          <h2 style={{ font: '400 clamp(26px, 4vw, 36px)/1.15 Georgia, serif', margin: '10px 0' }}>Make your next study session count.</h2>
          <p style={{ color: '#d5e4d6', lineHeight: 1.7 }}>{cta}</p>
          <Link href="/learn" style={{ display: 'inline-block', background: '#c5e2bd', color: '#173e2b', padding: '12px 18px', borderRadius: 999, textDecoration: 'none', fontWeight: 800, marginTop: 8 }}>Open Dia4AI Learning →</Link>
        </section>
        <footer style={{ marginTop: 30, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', color: '#718174', fontSize: 12 }}>
          <span>Dia4AI · Learn, practise and grow</span><Link href="/learn">More learning guides</Link>
        </footer>
      </div>
    </main>
  );
}
