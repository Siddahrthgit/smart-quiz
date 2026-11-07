'use client';

import { use, useEffect, useState } from "react";

type Project = {
  title: string;
  summary: string;
  categoryLabel?: string;
  version?: string;
  validationStatus?: string;
  priceMinor: number;
  currency: string;
  previewManifest?: Record<string, unknown>;
};

export default function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/marketplace/projects/" + encodeURIComponent(slug), { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Project not found");
        if (!cancelled) setProject(data.project);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Project not found");
      });
    return () => { cancelled = true; };
  }, [slug]);

  if (error) {
    return <main style={{ padding: 40, color: "#f4f0e7", background: "#090a09", minHeight: "100vh" }}>
      <p>{error}</p>
      <a href="/marketplace" style={{ color: "#d7bd8a" }}>Back to marketplace</a>
    </main>;
  }

  if (!project) {
    return <main style={{ padding: 40, color: "#a6a095", background: "#090a09", minHeight: "100vh" }}>Loading project…</main>;
  }

  const manifest = project.previewManifest || {};

  return <main style={{ minHeight: "100vh", background: "#090a09", color: "#f4f0e7", padding: "36px 6vw", fontFamily: "Inter,system-ui,sans-serif" }}>
    <a href="/marketplace" style={{ color: "#d7bd8a", textDecoration: "none" }}>← Marketplace</a>
    <div style={{ maxWidth: 900, margin: "55px auto" }}>
      <div style={{ color: "#d7bd8a", fontSize: 11, fontWeight: 800, letterSpacing: ".14em" }}>{project.categoryLabel?.toUpperCase()}</div>
      <h1 style={{ fontFamily: "Georgia,serif", fontSize: "clamp(40px,7vw,68px)", lineHeight: 1, margin: "14px 0" }}>{project.title}</h1>
      <p style={{ color: "#a6a095", fontSize: 17, lineHeight: 1.7 }}>{project.summary}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12, marginTop: 30 }}>
        <Info title="Version" value={project.version || "—"} />
        <Info title="Validation" value={project.validationStatus || "unreviewed"} />
        <Info title="Price" value={new Intl.NumberFormat(undefined, { style: "currency", currency: project.currency, maximumFractionDigits: 0 }).format(project.priceMinor / 100)} />
      </div>
      <section style={{ marginTop: 30, border: "1px solid #2b2a25", background: "#10110f", borderRadius: 16, padding: 22 }}>
        <h2>Project package</h2>
        <p style={{ color: "#a6a095", lineHeight: 1.6 }}>A reviewed package can contain drawings, CAD/BIM files, calculations, BOQ, specifications, reports and project-specific Dia context. Exact deliverables are shown in the reviewed manifest.</p>
        <pre style={{ whiteSpace: "pre-wrap", color: "#c8c1b4", fontSize: 12, lineHeight: 1.6 }}>{JSON.stringify(manifest, null, 2)}</pre>
        <button disabled style={{ border: 0, borderRadius: 9, padding: "11px 16px", background: "#3a372e", color: "#a6a095" }}>Purchase — checkout not configured</button>
      </section>
    </div>
  </main>;
}

function Info({ title, value }: { title: string; value: string }) {
  return <div style={{ border: "1px solid #2b2a25", borderRadius: 13, padding: 16, background: "#10110f" }}>
    <div style={{ color: "#a6a095", fontSize: 11 }}>{title}</div>
    <div style={{ marginTop: 7, fontWeight: 800 }}>{value}</div>
  </div>;
}
