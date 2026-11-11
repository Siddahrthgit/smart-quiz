"use client";

import { useMemo, useState } from "react";

const products = [
  {
    name: "IIA Assistant",
    eyebrow: "Your everyday AI workspace",
    description: "Ask questions, work with supported files, and get help thinking through tasks in one place.",
    href: "https://iia.duckdns.org/",
    action: "Open IIA",
    mark: "✦",
  },
  {
    name: "IIA Business",
    eyebrow: "AI for business workflows",
    description: "Review and rewrite documents, organize ideas, and work with business materials such as reports and presentations.",
    href: "https://iia.duckdns.org/business",
    action: "Explore IIA Business",
    mark: "▧",
  },
  {
    name: "StudyPDF",
    eyebrow: "Study from your own material",
    description: "Turn study PDFs into a more useful learning workflow with document questions and exam-practice features.",
    href: "https://iiagenerate.duckdns.org/",
    action: "Open StudyPDF",
    mark: "▤",
  },
];

const answers: Record<string, string> = {
  "What is IIA?": "IIA (Integrated Intelligence Agent) is a set of AI tools designed to help people work through questions and tasks. Choose IIA Assistant for general help, or IIA Business for document-focused business workflows.",
  "I need help with my business": "IIA Business is designed for business-focused work such as reviewing or rewriting documents and working with reports and presentations. You can explore it at iia.duckdns.org/business.",
  "I want to study a PDF": "StudyPDF is the study-focused product. It is intended for learning from PDF material and practicing with generated questions. Open iiagenerate.duckdns.org.",
  "Which product should I choose?": "For general AI help, choose IIA Assistant. For work documents and business workflows, choose IIA Business. For exam preparation using PDFs, choose StudyPDF.",
};

export default function LandingPage() {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [customQuestion, setCustomQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const choices = useMemo(() => Object.keys(answers), []);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || isSending) return;

    setQuestion(message);
    setReply("");
    setCustomQuestion("");
    setIsSending(true);

    try {
      const response = await fetch("/api/dia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const payload = await response.json().catch(() => ({})) as { reply?: string; message?: string };
      if (!response.ok) {
        throw new Error(payload.message || "Dia is temporarily unavailable. Please try again shortly.");
      }
      if (typeof payload.reply !== "string" || !payload.reply.trim()) {
        throw new Error("Dia returned an empty response. Please try again.");
      }
      setReply(payload.reply);
    } catch (error) {
      setReply(error instanceof Error ? error.message : "Dia could not complete this request. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="landing">
      <header className="nav">
        <a className="brand" href="https://integratedia.duckdns.org" aria-label="Integrated Intelligence Agent home">
          <span className="brand-icon">I</span><span><strong>IIA</strong><small>Integrated Intelligence Agent</small></span>
        </a>
        <nav>
          <a href="#products">Products</a>
          <a href="#business">IIA Business</a>
          <a href="#dia">Meet Dia</a>
        </nav>
        <a className="nav-cta" href="https://iia.duckdns.org/">Open IIA <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> ONE CONNECTED PLACE FOR AI TOOLS</div>
          <h1>Make complex work<br /><span>feel simpler.</span></h1>
          <p className="hero-text">Discover AI tools for everyday questions, business workflows, and smarter study. Start here, find the right product, and get moving.</p>
          <div className="hero-actions">
            <a className="primary-btn" href="#products">Explore products <span>→</span></a>
            <button className="secondary-btn" onClick={() => { setChatOpen(true); document.getElementById("dia")?.scrollIntoView({ behavior: "smooth" }); }}>Ask Dia <span>✦</span></button>
          </div>
          <div className="hero-note"><span className="note-dot" /> One guide. Three focused ways to get started.</div>
        </div>
        <div className="hero-visual" aria-label="Illustration of the Dia AI guide">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="dia-orb"><div className="orb-core">d<span>·</span></div><span className="orb-spark spark-a">✦</span><span className="orb-spark spark-b">✧</span></div>
          <div className="float-card card-top"><span className="mini-icon purple">✦</span><div><b>Meet Dia</b><small>Your product guide</small></div><span className="online" /></div>
          <div className="float-card card-bottom"><span className="mini-icon green">✓</span><div><b>Find your next step</b><small>Study · Create · Work</small></div></div>
          <div className="visual-caption">YOUR AI PRODUCT COMPANION</div>
        </div>
      </section>

      <section className="trust-strip"><span>BUILT FOR PRACTICAL USE</span><i /> Learn with clarity <i /> Work with confidence <i /> Choose the right tool</section>

      <section className="products-section" id="products">
        <div className="section-heading"><div><div className="eyebrow">EXPLORE THE ECOSYSTEM</div><h2>One starting point.<br /><span>The right tool for your goal.</span></h2></div><p>Each product has a clear purpose. Choose what you need and continue on its dedicated website.</p></div>
        <div className="product-grid">
          {products.map((product, index) => <article className={index === 1 ? "product-card featured" : "product-card"} id={index === 1 ? "business" : undefined} key={product.name}>
            <div className="product-card-top"><span className={"product-mark mark-" + index}>{product.mark}</span><span className="product-index">0{index + 1}</span></div>
            <div className="product-eyebrow">{product.eyebrow}</div><h3>{product.name}</h3><p>{product.description}</p>
            <a className="product-link" href={product.href}>{product.action}<span>↗</span></a>
          </article>)}
        </div>
        <div className="business-callout"><div className="callout-symbol">▧</div><div><span className="eyebrow">FOR TEAMS AND PROFESSIONALS</span><h3>Put IIA Business to work on real workflows.</h3><p>Start with a document, a report, or a business question. Use the business workspace to review and improve work more efficiently.</p></div><a className="primary-btn" href="https://iia.duckdns.org/business">Explore IIA Business <span>→</span></a></div>
      </section>

      <section className="dia-section" id="dia">
        <div className="dia-intro"><div className="eyebrow">YOUR GUIDE TO IIA</div><h2>Not sure where<br /><span>to begin?</span></h2><p>Dia helps you understand what each product is for and points you to the most relevant next step.</p><div className="dia-bullets"><span><b>01</b> Explain the products</span><span><b>02</b> Match a tool to your goal</span><span><b>03</b> Send you to the right website</span></div></div>
        <div className="chat-panel">
          <div className="chat-head"><div className="chat-avatar">d</div><div><b>Dia</b><small><span className="online" /> Product guide</small></div><span className="chat-head-tag">IIA GUIDE</span></div>
          <div className="chat-body"><div className="message dia-message">Hi, I’m Dia. 👋 I can help you choose between IIA Assistant, IIA Business, and StudyPDF. What are you hoping to do?</div>
            {reply && <><div className="message user-message">{question || customQuestion}</div><div className="message dia-message">{reply}</div></>}
            <div className="suggestion-label">QUICK QUESTIONS</div><div className="suggestions">{choices.map(choice => <button key={choice} disabled={isSending} onClick={() => { setChatOpen(true); void ask(choice); }}>{choice}</button>)}</div>
            <form className="chat-input" onSubmit={event => { event.preventDefault(); void ask(customQuestion); }}>
              <input value={customQuestion} onChange={event => setCustomQuestion(event.target.value)} placeholder="Ask Dia anything…" aria-label="Ask Dia a question" disabled={isSending} />
              <button type="submit" aria-label="Send question" disabled={isSending || !customQuestion.trim()}>{isSending ? "…" : "↑"}</button>
            </form>
            <small className="chat-disclaimer">Dia uses IIA’s Gemini-powered service and is available without a paid subscription. Fair-use rate limits and provider availability apply; verify important information.</small>
          </div>
        </div>
      </section>

      <footer className="footer"><a className="brand" href="#top"><span className="brand-icon">I</span><span><strong>IIA</strong><small>Integrated Intelligence Agent</small></span></a><p>AI tools for learning, business, and everyday problem-solving.</p><div className="footer-links"><a href="https://iia.duckdns.org/">IIA Assistant</a><a href="https://iia.duckdns.org/business">IIA Business</a><a href="https://iiagenerate.duckdns.org/">StudyPDF</a></div><div className="footer-links"><a href="/#privacy">Privacy Policy</a><a href="/#terms">Terms of Use</a><a href="/#refund">Refund Policy</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>

      <style jsx>{`
        :global(*) { box-sizing: border-box; }
        :global(html) { scroll-behavior: smooth; }
        :global(body) { margin: 0; background: #080b16; color: #f5f6ff; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        .landing { overflow: hidden; background: radial-gradient(ellipse at 74% 5%, rgba(88,68,190,.17), transparent 36%), #080b16; color: #f5f6ff; min-height: 100vh; }
        a { color: inherit; text-decoration: none; }
        .nav { height: 78px; display:flex; align-items:center; justify-content:space-between; max-width:1160px; padding:0 28px; margin:auto; border-bottom:1px solid rgba(255,255,255,.08); }
        .brand { display:flex; align-items:center; gap:10px; font-size:17px; font-weight:750; letter-spacing:-.5px; }
        .brand-icon { width:31px; height:31px; display:grid; place-items:center; border-radius:10px; background:linear-gradient(145deg,#a78bfa,#635bdb); color:white; font-size:23px; font-weight:800; }
        .brand-light { color:#a99aff; }
        nav { display:flex; gap:29px; color:#a7adc4; font-size:12px; } nav a:hover,.footer-links a:hover { color:white; }
        .nav-cta { font-size:12px; font-weight:650; padding:11px 15px; border:1px solid #3a3d55; border-radius:10px; background:#15192a; } .nav-cta span { color:#b7a7ff; margin-left:9px; }
        .hero { max-width:1160px; margin:auto; min-height:540px; padding:88px 28px 70px; display:grid; grid-template-columns:1.05fr .95fr; align-items:center; position:relative; }
        .hero-glow { position:absolute; width:420px; height:420px; border-radius:50%; right:90px; top:50px; background:#6151d8; filter:blur(150px); opacity:.13; pointer-events:none; }
        .hero-copy { position:relative; z-index:1; }
        .eyebrow { color:#a99aff; font-size:10px; font-weight:750; letter-spacing:1.7px; }
        .pulse,.online { display:inline-block; width:7px; height:7px; border-radius:50%; background:#70dfb0; margin-right:8px; box-shadow:0 0 12px #70dfb055; }
        h1 { font-size:clamp(44px,5.6vw,68px); line-height:1.04; letter-spacing:-3.7px; margin:24px 0 20px; font-weight:760; } h1 span,h2 span { color:#a99aff; }
        .hero-text { max-width:480px; font-size:15px; line-height:1.85; color:#a9aec4; margin:0; }
        .hero-actions { display:flex; gap:12px; margin-top:30px; flex-wrap:wrap; }
        .primary-btn,.secondary-btn { display:inline-flex; align-items:center; gap:18px; padding:14px 18px; border-radius:10px; font-size:12px; font-weight:700; border:0; cursor:pointer; }
        .primary-btn { background:linear-gradient(135deg,#a18bff,#7668eb); color:white; box-shadow:0 8px 30px #7566e72c; } .primary-btn span { font-size:17px; }
        .secondary-btn { color:#f0edff; background:#171a2a; border:1px solid #30334c; } .secondary-btn span { color:#b5a7ff; font-size:16px; }
        .hero-note { color:#757c98; font-size:11px; margin-top:25px; } .note-dot { display:inline-block; width:5px; height:5px; background:#8e81ef; border-radius:50%; margin:0 8px 2px 0; }
        .hero-visual { height:360px; position:relative; display:grid; place-items:center; }
        .orbit { position:absolute; border:1px solid #9a8cff24; border-radius:50%; transform:rotate(-24deg); } .orbit-one { width:330px; height:240px; } .orbit-two { width:410px; height:300px; transform:rotate(38deg); border-color:#9a8cff18; }
        .dia-orb { width:170px; height:170px; border-radius:50%; display:grid; place-items:center; background:radial-gradient(circle at 34% 25%,#b7a8ff,#6554d6 54%,#24214e 100%); box-shadow:0 0 70px #7a69ff45,inset 0 0 28px #fff3; position:relative; }
        .orb-core { font-size:84px; font-weight:800; color:#fff; letter-spacing:-7px; text-shadow:0 5px 20px #17123e55; } .orb-core span { color:#baf6e0; }
        .orb-spark { position:absolute; color:#dcd5ff; } .spark-a { top:20px; right:14px; font-size:23px; } .spark-b { bottom:20px; left:18px; font-size:20px; }
        .float-card { position:absolute; display:flex; align-items:center; gap:11px; padding:13px 15px; background:#15192bea; border:1px solid #393957; border-radius:13px; box-shadow:0 15px 45px #0005; backdrop-filter:blur(12px); } .float-card b,.float-card small { display:block; } .float-card b { font-size:11px; } .float-card small { font-size:9px; color:#939ab6; margin-top:5px; } .card-top { top:37px; right:6px; } .card-bottom { bottom:35px; left:2px; }
        .mini-icon { width:31px; height:31px; border-radius:9px; display:grid; place-items:center; } .purple { color:#c1b5ff; background:#6758bc35; } .green { color:#7de3ba; background:#3a9d7730; }
        .visual-caption { position:absolute; bottom:0; color:#555d7a; font-size:8px; letter-spacing:2.3px; }
        .trust-strip { border-top:1px solid #ffffff0c; border-bottom:1px solid #ffffff0c; padding:20px 22px; display:flex; align-items:center; justify-content:center; gap:22px; color:#8b91ac; font-size:10px; flex-wrap:wrap; } .trust-strip span { color:#5f6682; letter-spacing:1.3px; font-size:9px; } .trust-strip i { width:3px; height:3px; border-radius:50%; background:#8778e8; }
        .products-section { max-width:1160px; margin:auto; padding:100px 28px 92px; }
        .section-heading { display:flex; align-items:end; justify-content:space-between; gap:30px; margin-bottom:36px; } h2 { font-size:clamp(31px,4vw,43px); letter-spacing:-1.9px; line-height:1.16; margin:14px 0 0; } .section-heading>p { max-width:340px; color:#969db6; font-size:12px; line-height:1.8; margin:0 0 5px; }
        .product-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:15px; } .product-card { min-height:280px; padding:23px; border:1px solid #282c43; background:linear-gradient(145deg,#141827,#101321); border-radius:16px; display:flex; flex-direction:column; align-items:flex-start; transition:transform .2s,border-color .2s; } .product-card:hover { transform:translateY(-4px); border-color:#6257a9; } .product-card.featured { background:linear-gradient(145deg,#211d3a,#121523); border-color:#6255a2; }
        .product-card-top { width:100%; display:flex; align-items:center; justify-content:space-between; margin-bottom:24px; } .product-mark { width:43px; height:43px; display:grid; place-items:center; border-radius:13px; font-size:23px; } .mark-0 { color:#c6b9ff; background:#6b59c82e; } .mark-1 { color:#9be5cc; background:#48a88b24; } .mark-2 { color:#f2d59c; background:#b58a3b24; } .product-index { color:#555c79; font-size:10px; letter-spacing:1px; }
        .product-eyebrow { color:#9e91ec; font-size:9px; letter-spacing:.8px; font-weight:700; } h3 { font-size:20px; letter-spacing:-.5px; margin:9px 0; } .product-card p { font-size:12px; line-height:1.8; color:#9ba1b8; margin:0 0 23px; } .product-link { display:flex; justify-content:space-between; gap:25px; align-items:center; margin-top:auto; color:#c0b6ff; font-size:11px; font-weight:700; width:100%; padding-top:15px; border-top:1px solid #ffffff12; } .product-link span { font-size:16px; }
        .business-callout { margin-top:20px; border:1px solid #34304e; background:linear-gradient(100deg,#17172a,#111522); border-radius:16px; padding:26px; display:flex; align-items:center; gap:20px; } .callout-symbol { width:48px; height:48px; flex-shrink:0; display:grid; place-items:center; background:#5d51a932; color:#c3b7ff; border-radius:13px; font-size:23px; } .business-callout>div:nth-child(2) { flex:1; } .business-callout h3 { font-size:18px; margin:8px 0; } .business-callout p { color:#9ba1b8; font-size:11px; line-height:1.7; margin:0; max-width:570px; } .business-callout .primary-btn { flex-shrink:0; }
        .dia-section { background:linear-gradient(120deg,#111423,#0c0f1b); border-top:1px solid #ffffff0d; border-bottom:1px solid #ffffff0d; padding:82px max(28px,calc((100% - 1104px)/2)); display:grid; grid-template-columns:.85fr 1.15fr; gap:65px; align-items:center; } .dia-intro h2 { margin:17px 0; } .dia-intro>p { color:#9da3ba; font-size:13px; line-height:1.9; max-width:340px; } .dia-bullets { display:grid; gap:13px; margin-top:28px; color:#c3c7d8; font-size:11px; } .dia-bullets b { color:#9586f3; margin-right:12px; font-size:10px; }
        .chat-panel { border:1px solid #33354e; border-radius:17px; overflow:hidden; background:#101321; box-shadow:0 25px 80px #0003; } .chat-head { padding:17px 19px; display:flex; align-items:center; gap:11px; border-bottom:1px solid #ffffff10; } .chat-avatar { width:35px; height:35px; border-radius:11px; display:grid; place-items:center; font-size:23px; font-weight:800; background:linear-gradient(145deg,#a18bff,#6354d6); } .chat-head b,.chat-head small { display:block; } .chat-head b { font-size:12px; } .chat-head small { color:#858ba5; font-size:10px; margin-top:5px; } .chat-head small .online { width:5px; height:5px; margin-right:5px; } .chat-head-tag { margin-left:auto; font-size:8px; letter-spacing:1.2px; color:#9c91e7; border:1px solid #4d456e; padding:6px 8px; border-radius:6px; }
        .chat-body { padding:18px; } .message { font-size:11px; line-height:1.8; padding:12px 14px; border-radius:12px; max-width:95%; margin-bottom:12px; } .dia-message { color:#c4c8da; background:#1b2031; border:1px solid #2d3249; border-top-left-radius:3px; } .user-message { color:#f4f1ff; background:#51458c; border-top-right-radius:3px; margin-left:auto; } .suggestion-label { font-size:8px; letter-spacing:1.2px; color:#686f8b; margin:18px 0 10px; } .suggestions { display:flex; flex-wrap:wrap; gap:7px; } .suggestions button { color:#bfc3d8; background:#161a2a; border:1px solid #333750; padding:9px 10px; border-radius:8px; font-size:10px; cursor:pointer; text-align:left; } .suggestions button:hover { border-color:#8878e5; color:white; }
        .chat-input { display:flex; gap:8px; margin-top:16px; padding:6px; border:1px solid #343850; border-radius:11px; background:#0b0e19; } .chat-input input { min-width:0; flex:1; color:#f6f5ff; background:transparent; border:0; outline:none; padding:8px; font-size:11px; } .chat-input input::placeholder { color:#6f7690; } .chat-input button { width:32px; height:32px; border:0; border-radius:8px; color:white; background:#7768df; font-size:20px; cursor:pointer; } .chat-disclaimer { display:block; color:#626984; font-size:9px; margin:12px 2px 0; line-height:1.6; }
        .footer { max-width:1160px; margin:auto; padding:32px 28px 38px; display:grid; grid-template-columns:1fr 1.2fr 1.5fr; align-items:center; gap:16px; } .footer>p { font-size:10px; color:#747b96; } .footer-links { display:flex; justify-content:flex-end; gap:18px; font-size:10px; color:#9da3ba; } .footer>small { grid-column:1/-1; color:#505771; font-size:9px; border-top:1px solid #ffffff0c; padding-top:18px; margin-top:12px; }
        @media(max-width:760px) { .nav { height:68px; padding:0 18px; } nav { display:none; } .hero { padding:65px 22px 40px; grid-template-columns:1fr; } h1 { letter-spacing:-2.6px; } .hero-visual { height:310px; margin-top:24px; } .orbit-one { width:280px; } .orbit-two { width:330px; } .dia-orb { width:140px; height:140px; } .orb-core { font-size:70px; } .card-top { right:0; top:25px; } .card-bottom { left:0; bottom:25px; } .products-section { padding:70px 20px; } .section-heading { display:block; } .section-heading>p { margin-top:20px; } .product-grid { grid-template-columns:1fr; } .product-card { min-height:245px; } .business-callout { flex-wrap:wrap; padding:20px; } .business-callout .primary-btn { width:100%; justify-content:space-between; } .dia-section { padding:65px 20px; grid-template-columns:1fr; gap:30px; } .footer { padding:30px 20px; grid-template-columns:1fr; } .footer-links { justify-content:flex-start; flex-wrap:wrap; } .footer>small { grid-column:auto; } }
      `}</style>
    </main>
  );
}
