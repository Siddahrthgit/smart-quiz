'use client';

import Link from 'next/link';

const brief = 'I want to order the Dia4AI Business Website Package. Please confirm the exact scope, sample, delivery time, revisions, hosting/domain requirements and final price before payment. My business details are: ';

export default function BusinessWebsiteOfferPage() {
  return (
    <main className="offer-page">
      <header className="offer-nav">
        <Link href="/" className="brand"><span>D</span><b>Dia4AI</b></Link>
        <nav><Link href="/shop">Products</Link><Link href="/support">Contact</Link></nav>
      </header>

      <section className="offer-hero">
        <div className="hero-copy">
          <p className="eyebrow">DIA4AI · FIRST FEATURED OFFER</p>
          <h1>A professional website<br/><em>for your business.</em></h1>
          <p className="lead">Give customers one clear place to understand what you do, see your services and contact you. We build a clean, mobile-friendly business website around your real business information.</p>
          <div className="hero-actions">
            <Link className="primary" href="https://wa.me/9779844430032?text=Hello%20Dia4AI%2C%20I%20am%20interested%20in%20the%20Business%20Website%20Package.%20Please%20share%20the%20sample%2C%20exact%20deliverables%2C%20timeline%20and%20final%20quote.%20My%20business%20details%3A%20" target="_blank" rel="noreferrer">Request my website ↗</Link>
            <a className="secondary" href="#included">See what is included</a>
          </div>
          <p className="price-note"><strong>Pilot offer from NPR 1,499</strong><span>Final price depends on the agreed pages and features. No payment during planning.</span></p>
        </div>
        <div className="hero-visual" aria-label="Illustrative website layout preview">
          <div className="browser-bar"><i/><i/><i/><span>yourbusiness.com</span></div>
          <div className="sample-site">
            <div className="sample-nav"><b>YOUR BRAND</b><span>HOME　 ABOUT　 SERVICES　 CONTACT</span></div>
            <div className="sample-body"><small>WELCOME TO OUR BUSINESS</small><h2>Good work.<br/><em>Made with care.</em></h2><p>Tell your customers what you do and why they should choose you.</p><span className="sample-button">CONTACT OUR TEAM</span></div>
            <div className="sample-foot"><span>OUR SERVICES</span><span>ABOUT US</span><span>GET IN TOUCH</span></div>
          </div>
          <small className="visual-caption">Illustrative layout concept · not a client website</small>
        </div>
      </section>

      <section className="offer-section" id="included">
        <div className="section-heading"><p className="eyebrow">THE FIRST PACKAGE</p><h2>Everything a small business needs to get online.</h2><p>A focused first release, with scope agreed before work begins.</p></div>
        <div className="included-grid">
          <article><span>01</span><h3>One-page business website</h3><p>A clear homepage with your business introduction, services, key information and contact section.</p></article>
          <article><span>02</span><h3>Mobile-friendly layout</h3><p>A responsive design intended to work across phones, tablets and desktop screens.</p></article>
          <article><span>03</span><h3>Contact links</h3><p>Clickable phone, email and WhatsApp links when you provide the correct business details.</p></article>
          <article><span>04</span><h3>Your brand and content</h3><p>Your business name, logo, colours, service descriptions and supplied photos.</p></article>
          <article><span>05</span><h3>Preview and revisions</h3><p>Review the draft and request the agreed correction round before final handover.</p></article>
          <article><span>06</span><h3>Website files</h3><p>Delivery format and handover method are confirmed in the written scope before payment.</p></article>
        </div>
      </section>

      <section className="offer-split">
        <div><p className="eyebrow">CLEAR SCOPE. NO SURPRISES.</p><h2>What is not included by default.</h2><p>Custom domains, hosting fees, business email, online payments, booking systems, advanced dashboards, copywriting from scratch and ongoing maintenance are separate unless written into your quote.</p></div>
        <div className="scope-card"><h3>How ordering works</h3><ol><li><b>Tell us about your business.</b><span>Share the name, services, contact details and examples you like.</span></li><li><b>Review the written scope.</b><span>We confirm pages, deliverables, timeline, revisions and the total price.</span></li><li><b>Approve and pay.</b><span>Payment is requested only after you accept the complete scope and price.</span></li><li><b>Review and receive.</b><span>We build, share a preview, complete agreed revisions and hand over the files.</span></li></ol></div>
      </section>

      <section className="offer-cta"><p className="eyebrow">READY TO GET STARTED?</p><h2>Let's discuss your business website.</h2><p>Send us your business details. Our team will discuss the sample, confirm the deliverables and provide the final price before you commit.</p><Link className="primary" href="https://wa.me/9779844430032?text=Hello%20Dia4AI%2C%20I%20am%20interested%20in%20the%20Business%20Website%20Package.%20Please%20share%20the%20sample%2C%20exact%20deliverables%2C%20timeline%20and%20final%20quote.%20My%20business%20details%3A%20" target="_blank" rel="noreferrer">Request my website ↗</Link><small>Your enquiry is not an order. No payment is requested before you approve the complete scope and quote.</small></section>
      <footer className="offer-footer"><span>Dia4AI · One AI. Every Possibility.</span><Link href="/support">Support</Link></footer>

      <style jsx>{`
        :global(*){box-sizing:border-box}:global(body){margin:0;background:#f7f8fb;color:#14203b;font-family:Arial,Helvetica,sans-serif}
        a{color:inherit;text-decoration:none}.offer-page{min-height:100vh;background:#f7f8fb}.offer-nav{height:72px;max-width:1160px;margin:auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e6eaf1}.brand{display:flex;align-items:center;gap:10px;font-size:16px}.brand span{width:35px;height:35px;display:grid;place-items:center;border-radius:10px;background:#2056ff;color:white;font:700 23px Georgia,serif}.offer-nav nav{display:flex;gap:24px;font-size:12px;color:#53617b}
        .offer-hero{max-width:1160px;margin:auto;padding:76px 24px 66px;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:55px}.eyebrow{font-size:10px;letter-spacing:.16em;font-weight:800;color:#2056ff}.hero-copy h1{font:500 clamp(42px,5.6vw,66px)/1.02 Georgia,serif;letter-spacing:-.05em;margin:20px 0}.hero-copy h1 em{font-style:normal;color:#2056ff}.lead{max-width:570px;color:#66738b;font-size:14px;line-height:1.85}.hero-actions{display:flex;gap:11px;flex-wrap:wrap;margin-top:25px}.primary,.secondary{display:inline-flex;align-items:center;justify-content:center;padding:13px 18px;border-radius:9px;font-size:12px;font-weight:800}.primary{background:#2056ff;color:#fff}.secondary{border:1px solid #d7deeb;color:#34435f;background:#fff}.price-note{display:grid;gap:5px;margin-top:24px}.price-note strong{font-size:14px;color:#14203b}.price-note span{font-size:10px;color:#7b879b}
        .hero-visual{padding:13px;border:1px solid #dfe5ef;border-radius:17px;background:#fff;box-shadow:0 24px 70px #14203b12;transform:rotate(1deg)}.browser-bar{height:30px;display:flex;align-items:center;gap:5px;padding:0 7px;color:#98a3b6}.browser-bar i{width:7px;height:7px;border-radius:50%;background:#d4dae5}.browser-bar span{margin:auto;font-size:9px}.sample-site{min-height:310px;background:#eef2f8;color:#172443;border-radius:9px;overflow:hidden}.sample-nav{height:43px;padding:0 17px;display:flex;align-items:center;justify-content:space-between;background:#fff}.sample-nav b{font-size:10px;letter-spacing:.1em}.sample-nav span{font-size:7px;color:#66738b}.sample-body{padding:42px 28px 35px;background:linear-gradient(115deg,#e6edf8,#f8f9fc)}.sample-body small{font-size:8px;letter-spacing:.15em;color:#2056ff;font-weight:800}.sample-body h2{font:500 38px/1 Georgia,serif;margin:12px 0}.sample-body h2 em{font-style:normal;color:#2056ff}.sample-body p{max-width:270px;font-size:9px;line-height:1.7;color:#64718a}.sample-button{display:inline-block;margin-top:9px;padding:9px 12px;background:#2056ff;color:#fff;border-radius:4px;font-size:7px;font-weight:800;letter-spacing:.08em}.sample-foot{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:15px 17px;background:#fff;font-size:7px;font-weight:800;color:#65728a}.visual-caption{display:block;text-align:right;color:#98a3b6;font-size:8px;padding:9px 2px 0}
        .offer-section{padding:70px 24px;background:#fff}.section-heading{max-width:1160px;margin:0 auto 28px}.section-heading h2,.offer-split h2,.offer-cta h2{font:500 clamp(29px,4vw,43px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:10px 0}.section-heading>p:last-child{font-size:12px;color:#75819a}.included-grid{max-width:1160px;margin:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.included-grid article{padding:20px;border:1px solid #e4e9f2;border-radius:12px;background:#fff}.included-grid article>span{font-size:10px;color:#2056ff;font-weight:800}.included-grid h3{font-size:14px;margin:15px 0 7px}.included-grid p{font-size:11px;line-height:1.75;color:#75819a;margin:0}
        .offer-split{max-width:1160px;margin:auto;padding:70px 24px;display:grid;grid-template-columns:.8fr 1.2fr;gap:50px}.offer-split>div:first-child p:last-child{font-size:12px;line-height:1.8;color:#75819a}.scope-card{padding:25px;border:1px solid #e0e6f0;border-radius:15px;background:#fff}.scope-card h3{font:500 22px Georgia,serif;margin:0 0 18px}.scope-card ol{padding-left:20px;margin:0;display:grid;gap:17px}.scope-card li{padding-left:5px}.scope-card li b,.scope-card li span{display:block}.scope-card li b{font-size:12px}.scope-card li span{margin-top:5px;font-size:10px;line-height:1.6;color:#78849a}
        .offer-cta{padding:65px 24px;text-align:center;background:#101d3d;color:#fff}.offer-cta .eyebrow{color:#9ebaff}.offer-cta>p:not(.eyebrow){max-width:560px;margin:0 auto 22px;color:#c3cde0;font-size:12px;line-height:1.8}.offer-cta small{display:block;margin-top:13px;color:#9eabc4;font-size:9px}.offer-footer{max-width:1160px;margin:auto;padding:22px 24px;display:flex;justify-content:space-between;color:#7b879b;font-size:10px}
        @media(max-width:760px){.offer-nav{padding:0 15px}.offer-nav nav{gap:12px;font-size:10px}.offer-hero{grid-template-columns:1fr;padding:48px 17px;gap:30px}.hero-visual{transform:none}.included-grid{grid-template-columns:1fr 1fr}.offer-section{padding:48px 17px}.offer-split{grid-template-columns:1fr;padding:48px 17px;gap:22px}.offer-cta{padding:50px 18px}}
        @media(max-width:430px){.included-grid{grid-template-columns:1fr}.offer-nav nav{gap:8px}.brand{font-size:14px}}
      `}</style>
    </main>
  );
}
