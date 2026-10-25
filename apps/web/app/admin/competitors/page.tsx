'use client';

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type Row = Record<string, string>;
const panel: CSSProperties = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 16 };
const muted: CSSProperties = { color: "#64748b", fontSize: 13 };
const inputStyle: CSSProperties = { width: "100%", border: "1px solid #cbd5e1", borderRadius: 9, padding: "10px 12px", background: "#fff", color: "#0f172a" };

function parseCSV(text: string): Row[] {
  const records: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell.length === 0) quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell.replace(/\r$/, "")); if (row.some((v) => v.trim())) records.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell.length || row.length) { row.push(cell.replace(/\r$/, "")); records.push(row); }
  const headers = records.shift() || [];
  return records.map((values) => Object.fromEntries(headers.map((header, i) => [header, values[i] || ""])));
}

function Metric({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return <article style={panel}><p style={{ ...muted, margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 26, margin: "7px 0", color: "#0f172a" }}>{value}</strong>{note ? <p style={{ ...muted, margin: 0 }}>{note}</p> : null}</article>;
}

export default function AdminCompetitorsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [priority, setPriority] = useState("All priorities");
  const [page, setPage] = useState(1);
  const pageSize = 50;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = window.sessionStorage.getItem("iia_token") || "";
        if (!token) throw new Error("Sign in with your admin account, then reopen this page.");
        const response = await fetch("/api/competitors", { cache: "no-store", headers: { authorization: `Bearer ${token}` } });
        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.message || "Could not load the competitor database.");
        }
        const csv = await response.text();
        if (active) setRows(parseCSV(csv));
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load the competitor database.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const categories = useMemo(() => ["All categories", ...Array.from(new Set(rows.map((r) => r["Category"]).filter(Boolean))).sort()], [rows]);
  const priorities = ["All priorities", "High", "Medium", "Low"];
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter((r) => {
      const text = Object.values(r).join(" ").toLowerCase();
      return (!needle || text.includes(needle)) &&
        (category === "All categories" || r["Category"] === category) &&
        (priority === "All priorities" || (r["Audit priority"] || "").toLowerCase() === priority.toLowerCase());
    });
  }, [rows, search, category, priority]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const highPriority = rows.filter((r) => (r["Audit priority"] || "").toLowerCase() === "high").length;
  const unknownPricing = rows.filter((r) => /unknown|not checked|not verified/i.test(r["Pricing status"] || "") || /unknown|not verified/i.test(r["Pricing / public starting plan"] || "")).length;
  const download = () => {
    const blob = new Blob([rows.length ? Object.keys(rows[0]).map(escapeCSV).join(",") + "\r\n" + rows.map((r) => Object.keys(rows[0]).map((k) => escapeCSV(r[k] || "")).join(",")).join("\r\n") : ""], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "iia-competitor-database-audited-1000.csv"; a.click(); URL.revokeObjectURL(url);
  };
  function escapeCSV(value: string) { return '"' + value.replace(/"/g, '""') + '"'; }

  useEffect(() => { setPage(1); }, [search, category, priority]);

  return <main style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", padding: "24px 16px", fontFamily: "Arial, sans-serif" }}>
    <div style={{ maxWidth: 1440, margin: "0 auto" }}>
      <nav style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <Link href="/admin/analytics">← Admin analytics</Link>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href="https://github.com/Siddahrthgit/smart-quiz/tree/research/iia-competitor-database-2026-10/research" target="_blank" rel="noreferrer">Research files on GitHub ↗</a>
          <button onClick={download} disabled={!rows.length} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 13px", background: "#fff", cursor: "pointer" }}>Download CSV</button>
        </div>
      </nav>
      <header style={{ margin: "24px 0" }}>
        <p style={{ ...muted, letterSpacing: 2, fontWeight: 700 }}>PRIVATE ADMIN AREA</p>
        <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", margin: "8px 0" }}>IIA Competitor Intelligence</h1>
        <p style={{ color: "#475569", maxWidth: 900, lineHeight: 1.6, margin: 0 }}>Search and filter the 1,000-record research longlist. This is an audited discovery database, not 1,000 fully verified direct competitors. URL activity, business status, service evidence, and most prices still require individual verification.</p>
      </header>
      {loading ? <p role="status">Loading competitor database…</p> : null}
      {error ? <div role="alert" style={{ ...panel, borderColor: "#fca5a5", color: "#991b1b" }}>{error}<p><Link href="/login">Go to sign in</Link>. Access is limited to admin emails configured on the server.</p></div> : null}
      {!loading && !error ? <>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 18 }}>
          <Metric label="Research records" value={rows.length} note="Original row order; not a competitive ranking" />
          <Metric label="Filtered results" value={filtered.length} note="Updates as you search" />
          <Metric label="High-priority audit flags" value={highPriority} note="Review priority, not company quality" />
          <Metric label="Pricing needs verification" value={unknownPricing} note="Not a statement that no price exists" />
        </section>
        <section style={{ ...panel, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 12, marginBottom: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Search all fields<input aria-label="Search competitors" placeholder="Company, capability, website, price, audit flag…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inputStyle, marginTop: 7 }} /></label>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Category<select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...inputStyle, marginTop: 7 }}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label style={{ fontSize: 13, fontWeight: 700 }}>Audit priority<select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ ...inputStyle, marginTop: 7 }}>{priorities.map((item) => <option key={item}>{item}</option>)}</select></label>
        </section>
        <p style={muted}>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} matching records.</p>
        <div style={{ ...panel, overflowX: "auto", padding: 0 }}>
          <table style={{ width: "100%", minWidth: 1080, borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
            <thead><tr>{["Record ID (original row order; not competitive rank)", "Company / product", "Category", "Competitive tier", "Website / product URL", "Pricing / public starting plan", "Audit priority", "Audit flags"].map((h) => <th key={h} style={{ padding: 11, borderBottom: "1px solid #e2e8f0", background: "#f1f5f9", position: "sticky", top: 0, verticalAlign: "top" }}>{h}</th>)}</tr></thead>
            <tbody>{visible.map((r, i) => <tr key={r["Record ID (original row order; not competitive rank)"] || i}>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{r["Record ID (original row order; not competitive rank)"]}</td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 180 }}><strong>{r["Company / product"]}</strong><div style={{ ...muted, marginTop: 4 }}>{r["Capability evidence / source description"]}</div></td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{r["Category"]}</td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{r["Competitive tier"]}</td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", maxWidth: 220, overflowWrap: "anywhere" }}>{r["Website / product URL"] ? <a href={r["Website / product URL"]} target="_blank" rel="noreferrer">{r["Website / product URL"]} ↗</a> : "Not listed"}</td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 170 }}>{r["Pricing / public starting plan"] || "Unknown"}</td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{r["Audit priority"] || "Unassigned"}</td>
              <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 220 }}>{r["Audit flags"] || "No automated flags"}</td>
            </tr>)}</tbody>
          </table>
          {visible.length === 0 ? <p style={{ padding: 18 }}>No records match these filters.</p> : null}
        </div>
        <nav aria-label="Database pages" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, margin: "16px 0 28px" }}>
          <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 13px", background: "#fff" }}>Previous</button>
          <span style={muted}>Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 13px", background: "#fff" }}>Next</button>
        </nav>
      </> : null}
    </div>
  </main>;
}
