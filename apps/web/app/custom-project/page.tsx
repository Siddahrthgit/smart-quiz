'use client';

import { FormEvent, useState } from "react";

const fields = ["Civil & Structural","MEP Engineering","Mechanical","Electrical & Power","Electronics & Instrumentation","Chemical & Process","Computer & Software","Robotics & Automation","Environmental","Energy & Renewables","Architecture & BIM","Other Engineering","Other / Non-engineering"];

export default function CustomProject() {
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);

  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setStatus("");
    const token=window.sessionStorage.getItem("iia_token")||"";
    if(!token){setStatus("Please sign in before submitting a custom project.");setBusy(false);return;}
    const form=new FormData(e.currentTarget);
    const deliverables=String(form.get("deliverables")||"").split(",").map(x=>x.trim()).filter(Boolean);
    const preferredFormats=String(form.get("formats")||"").split(",").map(x=>x.trim()).filter(Boolean);
    try {
      const budget=String(form.get("budget")||"");
      const r=await fetch("/api/marketplace/custom-requests",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+token},body:JSON.stringify({
        title:String(form.get("title")||""),field:String(form.get("field")||""),brief:String(form.get("brief")||""),
        intendedUse:String(form.get("intendedUse")||""),deliverables,preferredFormats,budgetCurrency:"NPR",
        budgetMinor:budget?Math.round(Number(budget)*100):undefined,targetDate:String(form.get("targetDate")||"")||undefined,
      })});
      const d=await r.json(); if(!r.ok) throw new Error(d.message||"Request failed");
      setDone(true); setStatus("Request "+d.request.id+" submitted. Feasibility review comes before any proposal or delivery commitment.");
    } catch(err){setStatus(err instanceof Error?err.message:"Could not submit request.");}
    finally{setBusy(false);}
  }

  if(done) return <main style={{minHeight:"100vh",background:"#090a09",color:"#f4f0e7",padding:"50px 6vw",fontFamily:"Inter,system-ui,sans-serif"}}><div style={{maxWidth:760,margin:"80px auto",border:"1px solid #2b2a25",borderRadius:18,padding:30,background:"#10110f"}}><div style={{color:"#d7bd8a",fontWeight:800}}>REQUEST SUBMITTED</div><h1 style={{fontFamily:"Georgia,serif",fontSize:48}}>Your project brief is in review.</h1><p style={{color:"#a6a095",lineHeight:1.7}}>{status}</p><a href="/marketplace" style={{color:"#d7bd8a"}}>Return to marketplace</a></div></main>;

  return <main style={{minHeight:"100vh",background:"#090a09",color:"#f4f0e7",padding:"34px 6vw 70px",fontFamily:"Inter,system-ui,sans-serif"}}>
    <a href="/marketplace" style={{color:"#d7bd8a",textDecoration:"none"}}>← Marketplace</a>
    <div style={{maxWidth:820,margin:"50px auto"}}>
      <div style={{color:"#d7bd8a",fontSize:11,fontWeight:800,letterSpacing:".15em"}}>CUSTOM PROJECT STUDIO</div>
      <h1 style={{fontFamily:"Georgia,serif",fontSize:"clamp(42px,7vw,70px)",lineHeight:1,margin:"14px 0"}}>Bring your own project idea.</h1>
      <p style={{color:"#a6a095",fontSize:16,lineHeight:1.7}}>Tell IIA what you need, even if your field is not in the catalogue. The request is reviewed for scope and feasibility before a proposal is issued.</p>
      <form onSubmit={submit} style={{marginTop:30,display:"grid",gap:14}}>
        <Input name="title" label="Project title" placeholder="e.g. Smart irrigation monitoring system" required />
        <label>Field<select name="field" required style={select}>{fields.map(x=><option key={x}>{x}</option>)}</select></label>
        <Input name="intendedUse" label="Intended use" placeholder="Study, prototype, commercial, internal project, etc." />
        <label>Project brief<textarea name="brief" required maxLength={8000} placeholder="Describe the problem, objectives, existing information and required outcome." style={{...input,minHeight:170,resize:"vertical"}} /></label>
        <Input name="deliverables" label="Expected deliverables" placeholder="Drawings, CAD, BOQ, report, source code, calculations" />
        <Input name="formats" label="Preferred formats" placeholder="PDF, DWG, DXF, RVT, STEP, XLSX, DOCX" />
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}><Input name="budget" label="Indicative budget (NPR)" type="number" min="0" step="0.01" placeholder="Optional" /><Input name="targetDate" label="Target date" type="date" /></div>
        <button disabled={busy} style={{border:0,borderRadius:10,padding:14,background:"#d7bd8a",color:"#211b11",fontWeight:800,cursor:"pointer"}}>{busy?"Submitting…":"Submit project request →"}</button>
      </form>
      {status?<p role="status" style={{color:"#a6a095",lineHeight:1.6,marginTop:18}}>{status}</p>:null}
    </div>
  </main>;
}
const input={width:"100%",boxSizing:"border-box" as const,border:"1px solid #2b2a25",borderRadius:10,background:"#10110f",color:"#f4f0e7",padding:"12px 13px",outline:"none"};
const select={...input};
function Input({name,label,placeholder,type="text",required=false,min,step}:{name:string;label:string;placeholder?:string;type?:string;required?:boolean;min?:string;step?:string}){return <label>{label}<input name={name} type={type} required={required} min={min} step={step} placeholder={placeholder} style={input}/></label>}