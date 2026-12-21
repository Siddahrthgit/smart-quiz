'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
const panel: React.CSSProperties = { border: '1px solid rgba(168,180,255,.2)', borderRadius: 18, padding: 20, background: 'rgba(12,17,33,.88)' };
const muted: React.CSSProperties = { color: '#aeb9d8', lineHeight: 1.6 };
export default function LearnSpacePage() {
 const [signedIn,setSignedIn]=useState(false); const [ready,setReady]=useState(false);
 useEffect(()=>{setSignedIn(Boolean(window.sessionStorage.getItem('iia_token')));setReady(true)},[]);
 return <main style={{minHeight:'100vh',background:'radial-gradient(circle at top left,rgba(76,183,255,.13),transparent 34%),#060816',color:'#f3f6ff',padding:'28px 18px 60px',fontFamily:'Arial,Helvetica,sans-serif'}}><div style={{maxWidth:1120,margin:'0 auto'}}>
 <nav style={{display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}><Link href="/" style={{color:'#e8edff',fontWeight:800,textDecoration:'none'}}>IIA LEARN SPACE</Link><div style={{display:'flex',gap:16}}><Link href="/workspace">Ask Dia</Link><Link href="/business">Business</Link><Link href="/dashboard">Study dashboard</Link></div></nav>
 <header style={{padding:'54px 0 30px',maxWidth:760}}><p style={{color:'#9eafff',letterSpacing:'.16em',fontSize:12,fontWeight:700}}>LEARN · PRACTISE · IMPROVE</p><h1 style={{fontSize:'clamp(2.2rem,6vw,4rem)',lineHeight:1.05,letterSpacing:'-.05em'}}>Your learning workspace, powered by Dia.</h1><p style={{...muted,fontSize:17}}>Bring your study material, create practice quizzes, review your results, and build a consistent study routine. Your learning records stay tied to your own account.</p></header>
 {ready&&!signedIn?<section style={{...panel,marginBottom:22}}><h2>Sign in to keep your progress</h2><p style={muted}>Sign in before uploading private study documents and saving results.</p><Link href="/workspace#iia-auth-heading">Sign in</Link> · <Link href="/workspace#iia-auth-heading">Create account</Link></section>:null}
 <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:14}}>
 <article style={panel}><p>01 · STUDY MATERIAL</p><h2>Study with your PDF</h2><p style={muted}>Upload a PDF in the existing IIA workspace and ask Dia questions about your material. PDF-only upload support applies.</p><Link href="/workspace">Open study assistant →</Link></article>
 <article style={panel}><p>02 · PRACTICE</p><h2>Generate and take quizzes</h2><p style={muted}>Use the current quiz generation flow, attempt saved quizzes, and practise with questions from your study material.</p><Link href="/workspace">Open quiz creator →</Link></article>
 <article style={panel}><p>03 · PROGRESS</p><h2>Review your results</h2><p style={muted}>See your available quiz history, average score, best score, and recent attempts after signing in.</p><Link href="/dashboard">View study dashboard →</Link></article></section>
 <section style={{...panel,marginTop:18}}><h2>Learning tools roadmap</h2><p style={muted}>Flashcards, a saved study planner, and timed mock examinations remain planned until their storage, APIs, and acceptance tests are complete.</p></section></div></main>;
}
