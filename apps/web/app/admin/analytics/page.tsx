'use client';

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type Analytics = {
  generatedAt: string;
  users: { total: number; new7d: number; active7d: number; active30d: number };
  ai: { requests7d: number; requests30d: number; failures30d: number; averageLatencyMs30d: number };
  business: { paidSessions: number; revenueMinor: number; currency: string; revenueByCurrency: Array<{ currency: string; amountMinor: number; paidSessions: number }>; stripeConfigured: boolean; stripeReachable: boolean; recentPayments: Array<{ created: number; amount_total: number | null; currency: string; payment_status: string | null; mode: string }> };
  technical: { events7d: number; events30d: number; failedRequests30d: number; errorRate30d: number; p95LatencyMs30d: number; eventCounts30d: Record<string, number>; dailyRequests: Array<{ day: string; count: number }>; lastEvents: Array<{ at: string; category: string; method: string; status: number; durationMs: number }> };
  product: { quizzes: number; attempts: number; uploadedDocuments: number };
  privacy: string;
};

const panel: CSSProperties = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 18 };
const muted: CSSProperties = { color: "#64748b", fontSize: 13 };

function Metric({ label, value, detail }: { label: string; value: string | number; detail?: string }) {
  return <article style={panel}><p style={{ ...muted, margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 28, marginTop: 8, color: "#0f172a" }}>{value}</strong>{detail ? <p style={{ ...muted, marginBottom: 0 }}>{detail}</p> : null}</article>;
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const token = window.sessionStorage.getItem("iia_token") || "";
        if (!token) throw new Error("Sign in with your admin account, then open this page again.");
        const response = await fetch("/api/analytics", { cache: "no-store", headers: { authorization: `Bearer ${token}` } });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || "Could not load analytics.");
        if (active) setData(payload as Analytics);
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load analytics.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [refreshKey]);

  const maxDaily = useMemo(() => Math.max(1, ...(data?.technical.dailyRequests.map((item) => item.count) || [])), [data]);
  const money = (minor: number, currency: string) => new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase(), maximumFractionDigits: 2 }).format(minor / 100);

  return <main style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", padding: "28px 18px", fontFamily: "Arial, sans-serif" }}>
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <nav style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><Link href="/">← IIA home</Link><button onClick={() => setRefreshKey((key) => key + 1)} disabled={loading} style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 13px", background: "#fff", cursor: "pointer" }}>Refresh data</button></nav>
      <header style={{ margin: "28px 0" }}><p style={{ ...muted, letterSpacing: 2, fontWeight: 700 }}>PRIVATE ADMIN AREA</p><h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", margin: "8px 0" }}>IIA Analytics</h1><p style={{ color: "#475569", margin: 0 }}>Users, AI activity, business payments, and application health.</p>{data ? <p style={muted}>Updated {new Date(data.generatedAt).toLocaleString()}</p> : null}</header>
      {loading ? <p role="status">Loading private analytics…</p> : null}
      {error ? <div role="alert" style={{ ...panel, borderColor: "#fca5a5", color: "#991b1b", marginBottom: 20 }}>{error}<p><Link href="/login">Go to sign in</Link>. Analytics access requires an admin email configured on the server.</p></div> : null}
      {data ? <>
        <h2 style={{ fontSize: 19 }}>Users</h2><section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12, margin: "12px 0 28px" }}>
          <Metric label="Registered accounts" value={data.users.total} detail={`+${data.users.new7d} created in 7 days`} /><Metric label="Authenticated active users · 7 days" value={data.users.active7d} /><Metric label="Authenticated active users · 30 days" value={data.users.active30d} />
        </section>
        <h2 style={{ fontSize: 19 }}>AI usage</h2><section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12, margin: "12px 0 28px" }}>
          <Metric label="AI requests · 7 days" value={data.ai.requests7d} /><Metric label="AI requests · 30 days" value={data.ai.requests30d} /><Metric label="AI HTTP failures · 30 days" value={data.ai.failures30d} /><Metric label="Average response time" value={`${data.ai.averageLatencyMs30d} ms`} detail="30-day window" />
        </section>
        <h2 style={{ fontSize: 19 }}>IIA Business and payments</h2><section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12, margin: "12px 0 12px" }}>
          <Metric label="Paid checkout sessions" value={data.business.paidSessions} detail="Latest 100 Stripe sessions" /><Metric label="Recorded Stripe revenue" value={data.business.revenueByCurrency.length > 1 ? "Multiple currencies" : money(data.business.revenueMinor, data.business.currency)} detail={data.business.stripeConfigured ? "Paid sessions returned by Stripe" : "Add STRIPE_SECRET_KEY on server"} /><Metric label="Stripe connection" value={data.business.stripeConfigured ? (data.business.stripeReachable ? "Configured" : "Check logs") : "Not configured"} detail="Secret key remains server-side" />
        </section>
        {data.business.revenueByCurrency.length > 1 ? <article style={{ ...panel, marginTop: 12 }}>{data.business.revenueByCurrency.map((item) => <p key={item.currency} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{item.currency.toUpperCase()} · {item.paidSessions} paid sessions</span><strong>{money(item.amountMinor, item.currency)}</strong></p>)}</article> : null}
        <article style={{ ...panel, overflowX: "auto", marginTop: 12, marginBottom: 12 }}><h3 style={{ marginTop: 0 }}>Recent Stripe checkout sessions</h3><table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}><thead><tr>{["Created","Amount","Status","Type"].map((label) => <th key={label} style={{ padding: 9, borderBottom: "1px solid #e2e8f0" }}>{label}</th>)}</tr></thead><tbody>{data.business.recentPayments.map((payment,index) => <tr key={`${payment.created}-${index}`}>{[new Date(payment.created * 1000).toLocaleString(), payment.amount_total == null ? "—" : money(payment.amount_total, payment.currency), payment.payment_status || "unknown", payment.mode].map((value,i) => <td key={i} style={{ padding: 9, borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>{value}</td>)}</tr>)}</tbody></table>{data.business.recentPayments.length === 0 ? <p style={muted}>No Stripe sessions returned, or Stripe is not configured/reachable.</p> : null}</article>
        <p style={{ ...muted, marginBottom: 28 }}>Revenue is derived from the latest 100 Stripe Checkout sessions returned by Stripe, grouped by currency. It is not a full accounting ledger; refunds, disputes, pagination, and subscription lifecycle reporting are not included in this first version.</p>
        <h2 style={{ fontSize: 19 }}>Technical health</h2><section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12, margin: "12px 0 20px" }}>
          <Metric label="API events · 7 days" value={data.technical.events7d} /><Metric label="API events · 30 days" value={data.technical.events30d} /><Metric label="Failed requests · 30 days" value={data.technical.failedRequests30d} /><Metric label="HTTP error rate" value={`${data.technical.errorRate30d}%`} /><Metric label="P95 API latency" value={`${data.technical.p95LatencyMs30d} ms`} />
        </section>
        <article style={{ ...panel, marginBottom: 18 }}><h3 style={{ marginTop: 0 }}>Requests per day · 14 days</h3><div style={{ display: "grid", gridTemplateColumns: "repeat(14,minmax(0,1fr))", gap: 5, alignItems: "end", height: 150 }}>{data.technical.dailyRequests.map((item) => <div key={item.day} title={`${item.day}: ${item.count} requests`} style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "end", alignItems: "center", gap: 6 }}><div style={{ width: "100%", minHeight: 2, height: `${Math.max(2, item.count / maxDaily * 110)}px`, background: "#2563eb", borderRadius: "4px 4px 0 0" }} /><span style={{ ...muted, fontSize: 10, writingMode: "vertical-rl" }}>{item.day.slice(5)}</span></div>)}</div></article>
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 18, marginBottom: 18 }}>
          <article style={panel}><h3 style={{ marginTop: 0 }}>Product activity</h3><p>PDF uploads recorded: <strong>{data.product.uploadedDocuments}</strong></p><p>Quizzes: <strong>{data.product.quizzes}</strong></p><p>Quiz attempts: <strong>{data.product.attempts}</strong></p></article>
          <article style={panel}><h3 style={{ marginTop: 0 }}>API activity by category</h3>{Object.entries(data.technical.eventCounts30d).sort((a,b) => b[1]-a[1]).map(([name,count]) => <p key={name} style={{ display: "flex", justifyContent: "space-between", gap: 12, margin: "10px 0" }}><span>{name.replaceAll("_", " ")}</span><strong>{count}</strong></p>)}</article>
        </section>
        <article style={{ ...panel, overflowX: "auto", marginBottom: 18 }}><h3 style={{ marginTop: 0 }}>Recent API events</h3><table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}><thead><tr>{["Time","Category","Method","Status","Latency"].map((label) => <th key={label} style={{ padding: 9, borderBottom: "1px solid #e2e8f0" }}>{label}</th>)}</tr></thead><tbody>{data.technical.lastEvents.map((event,index) => <tr key={`${event.at}-${index}`}>{[new Date(event.at).toLocaleString(),event.category,event.method,String(event.status),`${event.durationMs} ms`].map((value,i) => <td key={i} style={{ padding: 9, borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>{value}</td>)}</tr>)}</tbody></table></article>
        <p style={muted}>{data.privacy}</p>
      </> : null}
    </div>
  </main>;
}
