'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
const panel:React.CSSProperties={border:'1px solid rgba(168,180,255,.2)',borderRadius:18,padding:22,background:'rgba(12,17,33,.9)'};
const muted:React.CSSProperties={color:'#b9c3e4',lineHeight:1.65};
export default function BusinessWorkspacePage(){
 const [signedIn,setSignedIn]=useState(false);const [ready,setReady]=useState(false);
 useEffect(()=>{setSignedIn(Boolean(window.sessionStorage.getItem('iia_token')));setReady(true)},[]);
 return <main style={{minHeight:'100vh',background:'radial-gradient(circle at top right,rgba(79,99,255,.16),transparent 35%),#060816',color:'#f3f6ff',padding:'28px 18px 60px',fontFamily:'Arial,Helvetica,sans-serif'}}><div style={{maxWidth:1120,margin:'0 auto'}}>
 <nav style={{display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}><Link href="/business" style={{color:'#e8edff',fontWeight:800,textDecoration:'none'}}>IIA BUSINESS</Link><div style={{display:'flex',gap:16}}><Link href="/workspace">Dia Workspace</Link><Link href="/learn">Learn Space</Link></div></nav>
 <header style={{padding:'54px 0 30px',maxWidth:780}}><p style={{color:'#aebcff',letterSpacing:'.16em',fontSize:12,fontWeight:700}}>BUSINESS WORKSPACE</p><h1 style={{fontSize:'clamp(2.2rem,6vw,4rem)',lineHeight:1.05,letterSpacing:'-.05em'}}>Make business work clearer with AI.</h1><p style={{...muted,fontSize:17}}>Review documents, improve drafts, and plan a controlled AI workflow around a real business problem. Keep source facts intact and approve important decisions yourself.</p></header>
 {ready&&!signedIn?<section style={{...panel,marginBottom:18}}><h2>Sign in before using private business material</h2><p style={muted}>The current review workflow requires an IIA account for private PDF uploads. Company tenant and team permissions must be completed before multi-user company data is enabled.</p><Link href="/login">Sign in</Link> · <Link href="/signup">Create account</Link></section>:null}
 <section style={{...panel,marginBottom:18}}><h2>Write &amp; Draw Studio</h2><p style={muted}>Create spreadsheets now, with document, presentation, drawing, CAD and civil design workspaces being developed.</p><Link href="/business/studio">Open Business Studio →</Link></section>
 <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:14}}>
 <article style={panel}><h2>Review &amp; Rewrite</h2><p style={muted}>Review text, supported PDFs, or links; request clearer professional writing while preserving facts and figures.</p><Link href="/business/review">Open review workspace →</Link></article>
 <article style={panel}><h2>Plan an integration</h2><p style={muted}>Define one workflow, existing tools, intended outcome, and human approval requirements.</p><Link href="/business#integration">Create an integration brief →</Link></article>
 <article style={panel}><h2>Plans and onboarding</h2><p style={muted}>Review current offers and contact IIA. Checkout depends on server configuration; payment alone does not activate an entitlement.</p><Link href="/business#plans">View plans →</Link></article></section>
 <section style={{...panel,marginTop:18}}><h2>Business workflows</h2><p style={muted}>Document review and rewrite use the existing flow. Proposal drafting, meeting action extraction, and spreadsheet analysis remain planned until dedicated handlers, tenant-scoped persistence, and acceptance tests are complete.</p></section></div></main>;
}