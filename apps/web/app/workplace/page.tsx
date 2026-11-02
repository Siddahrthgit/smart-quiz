'use client';
import Link from 'next/link';
import { useEffect,useState } from 'react';
const panel:React.CSSProperties={border:'1px solid rgba(168,180,255,.2)',borderRadius:18,padding:22,background:'rgba(12,17,33,.88)'};
const muted:React.CSSProperties={color:'#aeb9d8',lineHeight:1.6};
export default function WorkplacePage(){
 const [signedIn,setSignedIn]=useState(false);const [ready,setReady]=useState(false);
 useEffect(()=>{setSignedIn(Boolean(window.sessionStorage.getItem('iia_token')));setReady(true)},[]);
 return <main style={{minHeight:'100vh',background:'radial-gradient(circle at top right,rgba(117,104,255,.16),transparent 36%),#060816',color:'#f3f6ff',padding:'28px 18px 60px',fontFamily:'Arial,Helvetica,sans-serif'}}><div style={{maxWidth:1120,margin:'0 auto'}}>
 <nav style={{display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}><Link href="/" style={{color:'#e8edff',fontWeight:800,textDecoration:'none'}}>IIA WORKSPACE</Link><div style={{display:'flex',gap:16}}><Link href="/learn">Learn Space</Link><Link href="/business/workspace">Business</Link></div></nav>
 <header style={{padding:'54px 0 30px',maxWidth:780}}><p style={{color:'#aebcff',letterSpacing:'.16em',fontSize:12,fontWeight:700}}>ONE ASSISTANT · MANY TASKS</p><h1 style={{fontSize:'clamp(2.2rem,6vw,4rem)',lineHeight:1.05,letterSpacing:'-.05em'}}>Your work, with Dia.</h1><p style={{...muted,fontSize:17}}>Use one Gemini-powered assistant for questions, document-supported work, structured tasks, and grounded research when available. Review outputs before relying on them.</p></header>
 {ready&&!signedIn?<section style={{...panel,marginBottom:18}}><h2>Sign in for private document workflows</h2><p style={muted}>Public Dia conversation uses the current chat flow. Sign in for account-bound PDF uploads and protected workflows.</p><Link href="/login">Sign in</Link></section>:null}
 <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:14}}>
 <article style={panel}><h2>Ask Dia</h2><p style={muted}>Chat with the existing Gemini-backed assistant and use its current task-mode and source features.</p><Link href="/workspace">Open Dia chat →</Link></article>
 <article style={panel}><h2>Work with documents</h2><p style={muted}>Use supported PDF uploads and the existing document review workflow. Unsupported file types are not implied to work.</p><Link href="/business/review">Open Review &amp; Rewrite →</Link></article>
 <article style={panel}><h2>Build business workflows</h2><p style={muted}>Plan a measurable use case, review data boundaries, and identify human approval points.</p><Link href="/business/workspace">Open Business workspace →</Link></article></section>
 <p style={{...muted,marginTop:22}}>External actions such as sending, publishing, purchasing, or changing third-party systems require explicit human approval.</p></div></main>;
}