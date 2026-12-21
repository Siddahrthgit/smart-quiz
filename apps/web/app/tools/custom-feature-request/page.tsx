'use client';

import Link from "next/link";
import { useState } from "react";

const panel: React.CSSProperties = {
  border: "1px solid #dce3ee",
  background: "#ffffff",
  borderRadius: 18,
  padding: 22,
};

export default function CustomFeatureRequestPage() {
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Nepal");
  const [submitting, setSubmitting] = useState(false);

  function sendRequest() {
    if (description.trim().length < 20 || !name.trim() || !email.trim()) return;
    setSubmitting(true);
    const fee = country === "Nepal" ? "NPR 2,000" : "USD 15";
    const message = [
      "Hello Dia4AI, I want to submit a Custom Feature Request.",
      "Request fee: " + fee,
      "Name: " + name.trim(),
      "Email: " + email.trim(),
      "Country: " + country,
      "Feature request: " + description.trim(),
      "Please confirm the request process and official payment instructions.",
    ].join("\n");
    window.location.href = "https://wa.me/9779844430032?text=" + encodeURIComponent(message);
    setSubmitting(false);
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", boxSizing: "border-box", border: "1px solid #cbd5e1",
    borderRadius: 10, padding: "12px 13px", fontSize: 15, background: "#fff", color: "#172033",
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f5f7fb", color: "#172033", padding: "28px 18px 60px", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>
        <Link href="/tools" style={{ color: "#2056ff", textDecoration: "none", fontWeight: 700 }}>← Back to Tools</Link>
        <header style={{ padding: "42px 0 24px" }}>
          <p style={{ color: "#2056ff", fontSize: 12, fontWeight: 800, letterSpacing: ".14em" }}>DIA4AI · CUSTOM REQUEST</p>
          <h1 style={{ fontSize: "clamp(34px,7vw,54px)", letterSpacing: "-.04em", margin: "10px 0" }}>Request a feature.</h1>
          <p style={{ color: "#526078", lineHeight: 1.7, fontSize: 16 }}>Tell us what tool or feature you need. Submit your request directly to the Dia4AI team for review.</p>
        </header>

        <section style={{ ...panel, marginBottom: 16 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 19 }}>Fixed request fee</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
            <div style={{ background: "#f1f5ff", borderRadius: 12, padding: 16 }}>
              <p style={{ color: "#526078", margin: 0, fontSize: 13 }}>Nepal</p>
              <strong style={{ display: "block", fontSize: 28, marginTop: 5 }}>NPR 2,000</strong>
            </div>
            <div style={{ background: "#f1f5ff", borderRadius: 12, padding: 16 }}>
              <p style={{ color: "#526078", margin: 0, fontSize: 13 }}>International</p>
              <strong style={{ display: "block", fontSize: 28, marginTop: 5 }}>USD 15</strong>
            </div>
          </div>
          <p style={{ color: "#526078", fontSize: 13, lineHeight: 1.6, margin: "14px 0 0" }}>The request fee is fixed. Dia4AI will review feasibility and confirm what can be delivered. Do not send payment until the team provides official, verified payment instructions.</p>
        </section>

        <section style={panel}>
          <h2 style={{ marginTop: 0, fontSize: 21 }}>Describe your request</h2>
          <div style={{ display: "grid", gap: 14 }}>
            <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 700 }}>Your name
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" style={inputStyle} placeholder="Name" />
            </label>
            <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 700 }}>Email address
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" style={inputStyle} placeholder="you@example.com" />
            </label>
            <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 700 }}>Where are you based?
              <select value={country} onChange={(e) => setCountry(e.target.value)} style={inputStyle}>
                <option value="Nepal">Nepal — NPR 2,000</option>
                <option value="International">International — USD 15</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 7, fontSize: 13, fontWeight: 700 }}>What tool or feature do you need?
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} style={{ ...inputStyle, resize: "vertical" }} placeholder="Describe the problem, what the tool should do, and the result you expect (at least 20 characters)." />
            </label>
            <button type="button" onClick={sendRequest} disabled={!name.trim() || !email.trim() || description.trim().length < 20 || submitting} style={{ border: 0, borderRadius: 10, background: "#2056ff", color: "#fff", fontWeight: 800, padding: "14px 18px", fontSize: 15, cursor: "pointer", opacity: !name.trim() || !email.trim() || description.trim().length < 20 || submitting ? .5 : 1 }}>
              Continue to submit request via WhatsApp
            </button>
            <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.6, margin: 0 }}>This opens a pre-filled message for you to review and send. No payment is collected on this page, and submitting the message does not guarantee that a requested feature will be built.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
