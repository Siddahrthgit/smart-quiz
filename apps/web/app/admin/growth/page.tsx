'use client';

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

type Lead = { id: string; companyName: string; industry: string; country: string; website: string; businessEmail: string; sourceUrl: string; need: string; productFit: string; score: number; status: string; doNotContact: boolean; verifiedAt: string; createdAt: string };
type Campaign = { id: string; name: string; channel: string; audience: string; product: string; objective: string; adCopy: string; landingUrl: string; budgetLimitMinor: number | null; status: string };
type Payload = { summary: { leads: number; qualified: number; customers: number; suppressed: number; campaigns: number; awaitingApproval: number }; leads: Lead[]; campaigns: Campaign[]; controls: { automaticAdSpend: boolean; automaticPublishing: boolean; automaticOutreach: boolean } };
const panel: CSSProperties = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 16 };
const input: CSSProperties = { width: "100%", border: "1px solid #cbd5e1", borderRadius: 8, padding: "10px 11px", color: "#0f172a", background: "#fff" };
const muted: CSSProperties = { color: "#64748b", fontSize: 13 };
const button: CSSProperties = { border: 0, borderRadius: 8, padding: "10px 14px", background: "#5145cd", color: "#fff", cursor: "pointer", fontWeight: 700 };

export default function AdminGrowthPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [lead, setLead] = useState({ companyName: "", industry: "Construction", country: "", website: "", businessEmail: "", businessPhone: "", sourceUrl: "", need: "", productFit: "", score: "50", verifiedAt: "" });
  const [campaign, setCampaign] = useState({ name: "", channel: "Google Search", audience: "", product: "", objective: "", adCopy: "", landingUrl: "", budgetLimitMinor: "" });

  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    const token = window.sessionStorage.getItem("iia_token") || "";
    if (!token) throw new Error("Sign in with an admin account before opening Growth Engine.");
    const response = await fetch("/api/growth" + path, { ...init, cache: "no-store", headers: { "Content-Type": "application/json", authorization: `Bearer ${token}`, ...(init.headers || {}) } });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || "Growth Engine request failed.");
    return payload;
  }, []);

  useEffect(() => {
    let active = true;
    api("/").then((payload) => { if (active) setData(payload as Payload); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Could not load Growth Engine."); });
    return () => { active = false; };
  }, [api, refresh]);

  async function submitLead(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await api("/leads", { method: "POST", body: JSON.stringify({ ...lead, score: Number(lead.score) }) }); setLead({ companyName: "", industry: "Construction", country: "", website: "", businessEmail: "", businessPhone: "", sourceUrl: "", need: "", productFit: "", score: "50", verifiedAt: "" }); setRefresh((v) => v + 1); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save lead."); } finally { setBusy(false); }
  }
  async function submitCampaign(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await api("/campaigns", { method: "POST", body: JSON.stringify({ ...campaign, budgetLimitMinor: campaign.budgetLimitMinor || null }) }); setCampaign({ name: "", channel: "Google Search", audience: "", product: "", objective: "", adCopy: "", landingUrl: "", budgetLimitMinor: "" }); setRefresh((v) => v + 1); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save campaign."); } finally { setBusy(false); }
  }
  async function updateLead(id: string, changes: Record<string, unknown>) { try { await api("/leads/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(changes) }); setRefresh((v) => v + 1); } catch (e) { setError(e instanceof Error ? e.message : "Could not update lead."); } }
  async function updateCampaign(id: string, status: string) { try { await api("/campaigns/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ status }) }); setRefresh((v) => v + 1); } catch (e) { setError(e instanceof Error ? e.message : "Could not update campaign."); } }

  return <main style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", padding: "24px 16px", fontFamily: "Arial, sans-serif" }}>
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <nav style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}><Link href="/admin/analytics">← Admin analytics</Link><button style={{ ...button, background: "#fff", color: "#334155", border: "1px solid #cbd5e1" }} onClick={() => setRefresh((v) => v + 1)}>Refresh</button></nav>
      <header style={{ margin: "26px 0" }}><p style={{ ...muted, letterSpacing: 2, fontWeight: 700 }}>PRIVATE ADMIN AREA</p><h1 style={{ fontSize: "clamp(30px,4vw,42px)", margin: "8px 0" }}>Dia Growth Engine</h1><p style={{ color: "#475569", maxWidth: 780, lineHeight: 1.6 }}>Manage qualified business prospects and prepare campaigns. This first release is a manual, approval-controlled workspace—not an ad network autopilot.</p></header>
      {error ? <div role="alert" style={{ ...panel, borderColor: "#fca5a5", color: "#991b1b", marginBottom: 16 }}>{error} <Link href="/login">Sign in</Link></div> : null}
      {data ? <>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 18 }}>
          {([["Prospects",data.summary.leads],["Qualified",data.summary.qualified],["Customers",data.summary.customers],["Do not contact",data.summary.suppressed],["Campaigns",data.summary.campaigns],["Awaiting approval",data.summary.awaitingApproval]] as const).map(([label,value]) => <article key={label} style={panel}><p style={{ ...muted, margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 28, marginTop: 7 }}>{value}</strong></article>)}
        </section>
        <section style={{ ...panel, marginBottom: 18, background: "#f5f3ff", borderColor: "#c4b5fd" }}><strong>Safety controls</strong><p style={{ ...muted, marginBottom: 0 }}>Automatic ad spend: OFF · Automatic publishing: OFF · Automatic outreach: OFF. Campaign approval here records an internal decision only; it does not publish or spend money.</p></section>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16, marginBottom: 20 }}>
          <form onSubmit={submitLead} style={panel}>
            <h2 style={{ marginTop: 0 }}>Add a business prospect</h2><p style={muted}>Record a public business lead with its source and a specific product fit.</p>
            {([["companyName","Company name"],["industry","Industry"],["country","Country"],["website","Company website"],["businessEmail","Public business email"],["businessPhone","Public business phone"],["sourceUrl","Source URL"],["need","Identified business need"],["productFit","Matching Dia4AI product"],["score","Lead score (0–100)"],["verifiedAt","Verified date (ISO or YYYY-MM-DD)"]] as const).map(([key,label]) => <label key={key} style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "10px 0" }}>{label}<input required={!["website","businessEmail","businessPhone","verifiedAt"].includes(key)} type={key==="businessEmail"?"email":key==="score"?"number":"text"} min={key==="score"?0:undefined} max={key==="score"?100:undefined} value={lead[key]} onChange={(e) => setLead((v) => ({ ...v, [key]: e.target.value }))} style={{ ...input, marginTop: 5 }} /></label>)}
            <button disabled={busy} style={button}>Save prospect</button>
          </form>
          <form onSubmit={submitCampaign} style={panel}>
            <h2 style={{ marginTop: 0 }}>Prepare an advertisement</h2><p style={muted}>Create a draft. No platform connection or spend is triggered.</p>
            <label style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "10px 0" }}>Campaign name<input required value={campaign.name} onChange={(e) => setCampaign((v) => ({ ...v, name: e.target.value }))} style={{ ...input, marginTop: 5 }} /></label>
            <label style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "10px 0" }}>Channel<select value={campaign.channel} onChange={(e) => setCampaign((v) => ({ ...v, channel: e.target.value }))} style={{ ...input, marginTop: 5 }}>{["Google Search","Facebook","Instagram","LinkedIn","TikTok","YouTube","Organic"].map((v) => <option key={v}>{v}</option>)}</select></label>
            {([["audience","Target audience"],["product","Product / offer"],["objective","Campaign objective"],["landingUrl","Landing page URL"],["budgetLimitMinor","Internal budget ceiling (minor currency units)"]] as const).map(([key,label]) => <label key={key} style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "10px 0" }}>{label}<input required={!["landingUrl","budgetLimitMinor"].includes(key)} value={campaign[key]} onChange={(e) => setCampaign((v) => ({ ...v, [key]: e.target.value }))} style={{ ...input, marginTop: 5 }} /></label>)}
            <label style={{ display: "block", fontSize: 13, fontWeight: 700, margin: "10px 0" }}>Advertisement copy<textarea rows={5} value={campaign.adCopy} onChange={(e) => setCampaign((v) => ({ ...v, adCopy: e.target.value }))} style={{ ...input, marginTop: 5, resize: "vertical" }} /></label>
            <button disabled={busy} style={button}>Save campaign draft</button>
          </form>
        </section>
        <section style={{ ...panel, marginBottom: 18, overflowX: "auto" }}>
          <h2 style={{ marginTop: 0 }}>Prospect pipeline</h2>
          <table style={{ width: "100%", minWidth: 850, borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}><thead><tr>{["Company","Industry / country","Product fit","Score","Status","Contact restriction","Source"].map((v) => <th key={v} style={{ padding: 9, borderBottom: "1px solid #e2e8f0" }}>{v}</th>)}</tr></thead><tbody>{data.leads.map((item) => <tr key={item.id}><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}><strong>{item.companyName}</strong><div style={muted}>{item.businessEmail || "No email recorded"}</div></td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.industry} · {item.country}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.productFit}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.score}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}><select aria-label={"Status for "+item.companyName} value={item.status} onChange={(e) => updateLead(item.id,{status:e.target.value})} style={input}>{["new","qualified","contacted","replied","customer","not_fit"].map((v) => <option key={v}>{v}</option>)}</select></td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}><label><input type="checkbox" checked={item.doNotContact} onChange={(e) => updateLead(item.id,{doNotContact:e.target.checked})}/> Do not contact</label></td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}><a href={item.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a></td></tr>)}</tbody></table>
          {!data.leads.length ? <p style={muted}>No prospects added yet. Start with a small, manually verified list.</p> : null}
        </section>
        <section style={{ ...panel, overflowX: "auto" }}>
          <h2 style={{ marginTop: 0 }}>Campaign drafts</h2>
          <table style={{ width: "100%", minWidth: 700, borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}><thead><tr>{["Campaign","Channel","Audience","Product","Status","Approval workflow"].map((v) => <th key={v} style={{ padding: 9, borderBottom: "1px solid #e2e8f0" }}>{v}</th>)}</tr></thead><tbody>{data.campaigns.map((item) => <tr key={item.id}><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}><strong>{item.name}</strong><div style={muted}>{item.objective}</div></td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.channel}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.audience}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.product}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{item.status}</td><td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}><select aria-label={"Approval for "+item.name} value={item.status} onChange={(e) => updateCampaign(item.id,e.target.value)} style={input}>{["draft","ready_for_approval","approved","paused","completed"].map((v) => <option key={v} value={v}>{v.replaceAll("_"," ")}</option>)}</select></td></tr>)}</tbody></table>
          {!data.campaigns.length ? <p style={muted}>No campaigns drafted yet.</p> : null}
        </section>
      </> : <p role="status">Loading Growth Engine…</p>}
    </div>
  </main>;
}
