'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type AppProduct = {
  productName: string;
  field: string;
  shortDescription: string;
  appRoute: string;
  assistantContext: string;
  features: string[];
  sampleLabel: string;
  sampleContent: string;
  resources: Array<{title:string;type:string;description:string}>;
  starterPrompts: string[];
};

export default function ProductAppPage({ params }: { params: Promise<{ slug: string }> }) {
  const [slug,setSlug]=useState('');
  const [product,setProduct]=useState<AppProduct|null>(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(true);
  const [question,setQuestion]=useState('');
  const [reply,setReply]=useState('');
  const [asking,setAsking]=useState(false);

  useEffect(()=>{ params.then(value=>setSlug(value.slug)); },[params]);

  useEffect(()=>{
    if(!slug)return;
    const token=window.sessionStorage.getItem('iia_token')||'';
    if(!token){setError('Sign in with the account that purchased this product.');setBusy(false);return;}
    fetch('/api/shop/apps/'+encodeURIComponent(slug),{headers:{Authorization:'Bearer '+token}})
      .then(async response=>{
        const payload=await response.json().catch(()=>({}));
        if(!response.ok) throw new Error(payload.message||'This app is not available to your account.');
        setProduct(payload.product);
      })
      .catch(e=>setError(e instanceof Error?e.message:'The app could not be opened.'))
      .finally(()=>setBusy(false));
  },[slug]);

  async function askDia(prompt:string){
    const text=prompt.trim();
    if(!text||asking)return;
    setAsking(true);setReply('');
    try{
      const context=product?.assistantContext||'';
      const response=await fetch('/api/dia',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
        message:[
          'You are Dia, the in-product assistant for a purchased Dia4AI application.',
          'Stay inside the product context below. Help the user operate the app, fill forms, use samples, understand resources, draft supported content, or troubleshoot their workflow.',
          'Do not claim that an unsupported feature exists. Do not replace professional engineering approval, legal review, academic integrity, or other required human review.',
          'Product context: '+context,
          'User question: '+text
        ].join('\\n')
      })});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.message||'Dia could not answer.');
      setReply(typeof payload.reply==='string'?payload.reply:'Dia returned an empty response.');
    }catch(e){setReply(e instanceof Error?e.message:'Dia could not answer right now.');}
    finally{setAsking(false);}
  }

  if(busy)return <main className="product-app"><div className="app-state">Opening your purchased app…</div></main>;
  if(error)return <main className="product-app"><div className="app-state error"><h1>App access</h1><p>{error}</p><Link href="/shop">Return to Shop ↗</Link></div></main>;
  if(!product)return null;

  return <main className="product-app">
    <header className="app-nav"><Link href="/shop" className="brand"><span>d</span><b>Dia4AI</b></Link><div><span>{product.field}</span><Link href="/dia">Ask Dia ↗</Link></div></header>
    <section className="app-hero"><p className="eyebrow">PURCHASED PRODUCT · DIA INSIDE</p><h1>{product.productName}</h1><p>{product.shortDescription}</p><div className="app-badge">Your access is verified</div></section>
    <div className="app-layout">
      <section className="app-workspace">
        <div className="workspace-tabs"><button className="active">Workspace</button><button onClick={()=>document.getElementById('resources')?.scrollIntoView({behavior:'smooth'})}>Resources</button><button onClick={()=>document.getElementById('samples')?.scrollIntoView({behavior:'smooth'})}>Samples</button></div>
        <div className="workspace-panel">
          <p className="eyebrow">READY TO USE</p><h2>Start with your task</h2>
          <p>Use the workspace and ask Dia whenever you need help filling, drawing, explaining, checking or preparing supported content.</p>
          <div className="feature-grid">{product.features.map(item=><div key={item}><span>✓</span>{item}</div>)}</div>
        </div>
        <section id="samples" className="app-section"><p className="eyebrow">READY-MADE SAMPLE</p><h2>{product.sampleLabel}</h2><pre>{product.sampleContent}</pre></section>
        <section id="resources" className="app-section"><p className="eyebrow">PRODUCT RESOURCES</p><h2>Included with this app</h2><div className="resource-grid">{product.resources.map(item=><article key={item.title}><small>{item.type}</small><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></section>
      </section>
      <aside className="dia-panel">
        <div className="dia-head"><span className="dia-mark">d</span><div><b>Dia</b><small>Product Assistant</small></div></div>
        <p className="dia-intro">Ask how to use this app, fill a section, understand a sample, prepare supported content or solve a workflow problem.</p>
        <div className="starter-list">{product.starterPrompts.map(item=><button key={item} onClick={()=>{setQuestion(item);askDia(item)}}>{item} ↗</button>)}</div>
        <textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask Dia about this product…" rows={4}/>
        <button className="ask-button" disabled={asking||!question.trim()} onClick={()=>askDia(question)}>{asking?'Dia is working…':'Ask Dia ↗'}</button>
        {reply?<div className="dia-reply"><small>DIA RESPONSE</small><p>{reply}</p></div>:null}
      </aside>
    </div>
  </main>;
}
