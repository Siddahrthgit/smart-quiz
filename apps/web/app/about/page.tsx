import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Dia4AI | One AI. Every Possibility.',
  description: 'Learn what Dia4AI is building, how product availability is represented, and how we approach transparency, AI limitations and customer decisions.',
  alternates: { canonical: 'https://dia4ai.com/about' },
};

export default function AboutPage() {
  return (
    <main className="about-page">
      <header><Link href="/" className="brand"><span>D</span><b>Dia4AI</b></Link><nav><Link href="/insights">Insights</Link><Link href="/shop">Collection</Link><Link href="/support">Support</Link></nav></header>
      <article>
        <p className="eyebrow">ABOUT DIA4AI</p>
        <h1>One AI. <em>Every Possibility.</em></h1>
        <p className="lead">Dia4AI is being developed as a unified AI ecosystem that helps people explore useful products, learn, research, plan projects and turn ideas into practical work.</p>
        <h2>What we are building</h2>
        <p>Dia4AI brings two starting points together: Explore Our Collection for available products and resources, and Have an Idea? Build It. for people who need help defining a custom outcome. Dia is intended to help clarify the goal, identify suitable available capabilities, outline deliverables and explain the next steps before a customer commits.</p>
        <h2>We distinguish available from planned</h2>
        <p>A capability listed in a catalogue is not automatically a finished product. We distinguish implemented features, features that have passed acceptance checks and planned work. A product should only be presented as ready to purchase when its actual contents, limitations, access conditions, delivery method and support terms are clear.</p>
        <h2>How we approach AI</h2>
        <p>AI-generated information can be incomplete or incorrect. Users should review outputs before relying on them. Engineering, construction, legal, financial, medical and other high-impact decisions require appropriate qualified review. Dia4AI does not present AI output as a substitute for professional responsibility or regulatory approval.</p>
        <h2>Transparent decisions</h2>
        <p>We aim to show what a product includes, what it does not include, which parts are still being developed and what the customer will pay before payment. Custom work should have an agreed scope and quote before checkout.</p>
        <h2>Contact and support</h2>
        <p>For questions about products, access, delivery, privacy or support, use the <Link href="/support">Dia4AI support page</Link>. For practical guides and explanations, visit <Link href="/insights">Dia4AI Insights</Link>.</p>
      </article>
      <footer><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/support">Support</Link></footer>
      <style jsx>{`
        :global(body){margin:0;background:#f7f8fb;color:#15213b;font-family:Arial,Helvetica,sans-serif}.about-page{min-height:100vh;padding:0 22px}.about-page header{max-width:1080px;margin:auto;min-height:74px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e1e6ef}.brand{display:flex;align-items:center;gap:10px;color:#15213b;text-decoration:none}.brand span{width:36px;height:36px;display:grid;place-items:center;border-radius:10px;background:#2056ff;color:white;font-weight:800}.about-page nav{display:flex;gap:20px}.about-page nav a,.about-page footer a{color:#46536b;text-decoration:none;font-size:12px}.about-page article{max-width:760px;margin:auto;padding:65px 0 80px}.eyebrow{font-size:10px;letter-spacing:2px;font-weight:800;color:#2056ff}.about-page h1{font:400 clamp(42px,6vw,64px)/1.05 Georgia,serif;letter-spacing:-2px;margin:16px 0}.about-page h1 em{font-style:normal;color:#2056ff}.lead{font:400 19px/1.8 Georgia,serif;color:#46536b;border-bottom:1px solid #dfe4ed;padding-bottom:28px}.about-page h2{font:400 25px Georgia,serif;margin:32px 0 10px}.about-page article p:not(.eyebrow){font-size:15px;line-height:1.9;color:#4c5971}.about-page article a{color:#2056ff}.about-page footer{max-width:1080px;margin:auto;padding:22px 0 35px;border-top:1px solid #e1e6ef;display:flex;gap:20px}@media(max-width:600px){.about-page{padding:0 17px}.about-page header{padding:14px 0;align-items:flex-start;flex-direction:column}.about-page nav{gap:14px}.about-page article{padding-top:42px}}
      `}</style>
    </main>
  );
}
