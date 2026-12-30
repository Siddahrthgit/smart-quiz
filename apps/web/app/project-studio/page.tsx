'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ProjectStudioPage() {
  const [tab, setTab] = useState('Overview');
  const [tasks, setTasks] = useState([true, false, false, false]);
  const done = tasks.filter(Boolean).length;
  return (
    <main style={{minHeight:'100vh',background:'#f6f8f2',color:'#182a20',fontFamily:'Inter,system-ui,sans-serif'}}>
      <header style={{padding:'22px 5%',display:'flex',justifyContent:'space-between',borderBottom:'1px solid #dfe8dc',background:'#fff'}}>
        <Link href="/" style={{color:'#176b45',fontWeight:800,textDecoration:'none'}}>dia4ai · PROJECT STUDIO</Link>
        <nav style={{display:'flex',gap:18,fontSize:13}}><Link href="/build">Create project</Link><Link href="/projects">My projects</Link></nav>
      </header>
      <section style={{maxWidth:1000,margin:'40px auto',padding:'0 20px'}}>
        <p style={{fontSize:10,letterSpacing:2,color:'#56835c'}}>YOUR PROJECT WORKSPACE</p>
        <h1 style={{fontFamily:'Georgia,serif',fontWeight:400,fontSize:38}}>AI Business Platform</h1>
        <p style={{color:'#829084',fontSize:13}}>Created with Dia · Draft project</p>
        <div style={{padding:20,background:'#fff',border:'1px solid #dce8d8',borderRadius:12,margin:'25px 0'}}>
          <div style={{display:'flex',justifyContent:'space-between'}}><b>PROJECT PROGRESS</b><strong style={{color:'#176b45'}}>{done*25}%</strong></div>
          <div style={{height:7,background:'#e8efe5',borderRadius:8,marginTop:12}}><div style={{height:7,width:(done*25)+'%',background:'#298354',borderRadius:8}}/></div>
          <small style={{color:'#829084'}}>{done} of 4 tasks completed</small>
        </div>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:20}}>{['Overview','Tasks','Files','Budget','Dia AI'].map(x=><button key={x} onClick={()=>setTab(x)} style={{padding:'10px 15px',border:'1px solid #dce8d8',borderRadius:8,background:tab===x?'#176b45':'#fff',color:tab===x?'#fff':'#34533b'}}>{x}</button>)}</div>
        <section style={{padding:22,background:'#fff',border:'1px solid #e0e8dd',borderRadius:12}}>
          <p style={{fontSize:10,letterSpacing:2,color:'#56835c'}}>{tab.toUpperCase()}</p>
          {tab==='Overview' && <><h2 style={{fontFamily:'Georgia,serif',fontWeight:400}}>What you're building</h2><p>Build an AI-powered platform that helps businesses find customers and manage opportunities.</p><h3>Next tasks</h3>{['Define the project requirements','Research the target market','Prepare the development plan','Estimate project costs'].map((t,i)=><label key={t} style={{display:'flex',gap:12,padding:12,borderTop:'1px solid #edf1eb'}}><input type="checkbox" checked={tasks[i]} onChange={e=>setTasks(old=>old.map((v,n)=>n===i?e.target.checked:v))}/>{t}</label>)}</>}
          {tab==='Tasks' && <><h2>Project tasks</h2>{['Define the project requirements','Research the target market','Prepare the development plan','Estimate project costs'].map((t,i)=><label key={t} style={{display:'flex',gap:12,padding:12,borderTop:'1px solid #edf1eb'}}><input type="checkbox" checked={tasks[i]} onChange={e=>setTasks(old=>old.map((v,n)=>n===i?e.target.checked:v))}/>{t}</label>)}</>}
          {tab==='Files' && <><h2>Project files</h2><p>File upload and permanent storage will be connected in the next implementation stage.</p></>}
          {tab==='Budget' && <><h2>Project budget</h2><p>Define scope, required skills, time and tools before estimating costs. No quote is confirmed here.</p></>}
          {tab==='Dia AI' && <><h2>Work with Dia</h2><p>Use the existing Create Project page to generate a project plan.</p><Link href="/build" style={{color:'#176b45'}}>Open project planner ↗</Link></>}
        </section>
        <p style={{fontSize:10,color:'#829084',marginTop:25}}>Preview implementation: tasks update in this session. Files, budget persistence and project records still need backend integration.</p>
      </section>
    </main>
  );
}
