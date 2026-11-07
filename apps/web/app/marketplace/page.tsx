'use client';

import { FormEvent, useEffect, useState } from "react";

type Category = { id: string; slug: string; label: string };
type Project = { id: string; slug: string; title: string; summary: string; priceMinor: number; currency: string; category: string; categoryLabel: string };

export default function EngineeringMarketplace() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true); setMessage("");
    try {
      const query = new URLSearchParams();
      if (category) query.set("category", category);
      if (search.trim()) query.set("search", search.trim());
      const [c, p] = await Promise.all([
        fetch("/api/marketplace/categories", { cache: "no-store" }),
        fetch("/api/marketplace/projects?" + query.toString(), { cache: "no-store" }),
      ]);
      const cd = await c.json(); const pd = await p.json();
      if (!c.ok || !p.ok) throw new Error(pd.message || cd.message || "Could not load marketplace.");
      setCategories(cd.categories || []); setProjects(pd.products || []);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not load marketplace."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, [category]);
  function submitSearch(e: FormEvent) { e.preventDefault(); void load(); }

  return (
    <main style={{ minHeight: "100vh", background: "#090a09", color: "#f4f0e7", padding: "32px 5vw 70px", fontFamily: "Inter,system-ui,sans-serif" }}>
      <header style={{ maxWidth: 1180, margin: "0 auto 45px" }}>
        <a href="/app" style={{ color: "#d7bd8a", textDecoration: "none", fontSize: 13 }}>← Back to IIA</a>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 24, alignItems: "end", marginTop: 34, flexWrap: "wrap" }}>
          <div style={{ maxWidth: 760 }}>
            <div style={{ color: "#d7bd8a", fontSize: 11, fontWeight: 800, letterSpacing: ".16em" }}>IIA ENGINEERING PROJECT MARKETPLACE</div>
            <h1 style={{ fontFamily: "Georgia,serif", fontSize: "clamp(38px,7vw,72px)", lineHeight: .95, margin: "14px 0" }}>Engineering projects, with Dia inside.</h1>
            <p style={{ color: "#a6a095", fontSize: 16, lineHeight: 1.7, maxWidth: 690 }}>Buy complete sample projects with drawings, CAD/BIM assets, calculations, documentation and a project-specific Dia workspace. Need something different? Request a custom project.</p>
          </div>
          <a href="/custom-project" style={{ borderRadius: 10, background: "#d7bd8a", color: "#211b11", padding: "12px 17px", textDecoration: "none", fontWeight: 800 }}>Request custom project →</a>
        </div>
      </header>
      <section style={{ maxWidth: 1180, margin: "0 auto 26px", display: "flex", gap: 10, flexWrap: "wrap" }}>
        <form onSubmit={submitSearch} style={{ display: "flex", flex: "1 1 330px", minWidth: 260, border: "1px solid #2b2a25", background: "#10110f", borderRadius: 12, padding: 6 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." style={{ flex: 1, minWidth: 0, background: "transparent", border: 0, outline: 0, color: "#f4f0e7", padding: "10px 12px" }} />
          <button type="submit" style={{ border: 0, borderRadius: 8, background: "#2d2a22", color: "#f4f0e7", padding: "0 16px", cursor: "pointer" }}>Search</button>
        </form>
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ minWidth: 230, border: "1px solid #2b2a25", borderRadius: 12, background: "#10110f", color: "#f4f0e7", padding: "12px" }}>
          <option value="">All engineering fields</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.label}</option>)}
        </select>
      </section>
      {message ? <p style={{ maxWidth: 1180, margin: "0 auto 20px", color: "#e0b4a8" }}>{message}</p> : null}
      <section style={{ maxWidth: 1180, margin: "0 auto" }}>
        {loading ? <p style={{ color: "#a6a095" }}>Loading project catalogue…</p> :
          projects.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", gap: 16 }}>
            {projects.map(p => <article key={p.id} style={{ border: "1px solid #2b2a25", borderRadius: 17, background: "#10110f", padding: 20, minHeight: 265, display: "flex", flexDirection: "column" }}>
              <span style={{ color: "#d7bd8a", fontSize: 10, fontWeight: 800, letterSpacing: ".1em" }}>{p.categoryLabel.toUpperCase()}</span>
              <h2 style={{ fontSize: 20, margin: "14px 0 8px" }}>{p.title}</h2>
              <p style={{ color: "#a6a095", lineHeight: 1.6, fontSize: 13 }}>{p.summary}</p>
              <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                <span style={{ fontWeight: 800 }}>{new Intl.NumberFormat(undefined,{style:"currency",currency:p.currency,maximumFractionDigits:0}).format(p.priceMinor/100)}</span>
                <a href={"/marketplace/" + encodeURIComponent(p.slug)} style={{ border: "1px solid #3a372e", borderRadius: 9, color: "#f4f0e7", padding: "9px 12px", textDecoration: "none" }}>View project →</a>
              </div>
            </article>)}
          </div>
          : <div style={{ border: "1px dashed #3a372e", borderRadius: 16, padding: 35, color: "#a6a095" }}>No published projects match this filter yet. The catalogue is intentionally empty until each project package passes review.</div>}
      </section>
    </main>
  );
}