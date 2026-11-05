'use client';
import Link from 'next/link';
import ProjectHub from '../../../components/ProjectHub';
const panel:React.CSSProperties={border:'1px solid rgba(168,180,255,.2)',borderRadius:18,padding:22,background:'rgba(12,17,33,.9)'};
const muted:React.CSSProperties={color:'#b9c3e4',lineHeight:1.65};
export default function BusinessWorkspacePage(){
 return <main style={{minHeight:'100vh',background:'radial-gradient(circle at top right,rgba(79,99,255,.16),transparent 35%),#060816',color:'#f3f6ff',padding:'28px 18px 60px',fontFamily:'Arial,Helvetica,sans-serif'}}><div style={{maxWidth:1120,margin:'0 auto'}}>
 <nav style={{display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}><Link href="/business" style={{color:'#e8edff',fontWeight:800,textDecoration:'none'}}>IIA BUSINESS</Link><div style={{display:'flex',gap:16}}><Link href="/workspace">Dia Workspace</Link><Link href="/learn">Learn Space</Link><Link href="/workplace">Workplace</Link></div></nav>
 <header style={{padding:'54px 0 30px',maxWidth:780}}><p style={{color:'#aebcff',letterSpacing:'.16em',fontSize:12,fontWeight:700}}>BUSINESS WORKSPACE</p><h1 style={{fontSize:'clamp(2.2rem,6vw,4rem)',lineHeight:1.05,letterSpacing:'-.05em'}}>Make business work clearer with AI.</h1><p style={{...muted,fontSize:17}}>Review documents, improve drafts, and plan a controlled AI workflow around a real business problem. Keep source facts intact and approve important decisions yourself.</p></header>
 <section style={{...panel,marginBottom:18}}><h2>Write &amp; Draw Studio</h2><p style={muted}>Create and save spreadsheets now. Document, presentation, drawing, CAD and civil design workspaces are still under development.</p><Link href="/business/studio">Open Business Studio →</Link></section>
 <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:14}}>
 <article style={panel}><h2>Review &amp; Rewrite</h2><p style={muted}>Review text, supported PDFs, or links; request clearer professional writing while preserving facts and figures.</p><Link href="/business/review">Open review workspace →</Link></article>
 <article style={panel}><h2>Plan an integration</h2><p style={muted}>Define one workflow, existing tools, intended outcome, and human approval requirements.</p><Link href="/business#integration">Create an integration brief →</Link></article>
 <article style={panel}><h2>Plans and onboarding</h2><p style={muted}>Review current offers and contact IIA. Checkout depends on server configuration; payment alone does not activate an entitlement.</p><Link href="/business#plans">View plans →</Link></article></section>
 <ProjectHub space="business" />
 <section style={{...panel,marginTop:18}}><h2>Business workflows</h2><p style={muted}>Document review and rewrite use the existing flow. Inventory, accounting, full CAD, and company-wide multi-user controls remain planned.</p></section></div></main>;
}
