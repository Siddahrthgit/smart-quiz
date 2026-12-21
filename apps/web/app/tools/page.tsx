import Link from "next/link";

const groups = [
  {
    title: "Business operations",
    description: "Manage the everyday work of a shop, service business or team.",
    tools: [
      ["Billing & invoices", "Create customer bills and printable invoices.", "planned"],
      ["Inventory & stock", "Track products, quantities and stock movements.", "planned"],
      ["Sales & expenses", "Organize income, expenses and business records.", "planned"],
      ["Spreadsheet", "Work with tables, calculations and business data.", "planned"],
      ["Business documents", "Prepare business documents and reports.", "planned"],
      ["Design studio", "Create posters, menus and promotional material.", "planned"],
    ],
  },
  {
    title: "Learning and creation",
    description: "Write, draw, calculate and organize your study work.",
    tools: [
      ["Notes & notebooks", "Keep study notes organized by subject.", "planned"],
      ["Drawing & diagrams", "Create diagrams using reusable templates.", "planned"],
      ["Graphs & charts", "Turn data into clear visual explanations.", "planned"],
      ["PDF study", "Open the integrated Learn Space study hub.", "available", "/learn"],
      ["Quiz practice", "Continue to the learning and quiz hub.", "available", "/learn"],
    ],
  },
  {
    title: "Explore and collaborate",
    description: "Discover IIA capabilities and request a tool that fits your needs.",
    tools: [
      ["Custom Feature Request", "Request a new tool or feature for a fixed request fee.", "available", "/tools/custom-feature-request"],
      ["IIA Workplace", "Explore the shared IIA workspace hub.", "available", "/workplace"],
      ["Dia AI Assistant", "Ask Dia for help with ideas and tasks.", "available", "/workspace"],
      ["Business workspace", "Open the current business workspace hub.", "available", "/business/workspace"],
    ],
  },
] as const;

export default function ToolsPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#090a09", color: "#f4f0e7", padding: "clamp(20px,4vw,48px)", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <Link href="/app" style={{ color: "#d7bd8a", textDecoration: "none" }}>← Back to IIA dashboard</Link>
        <header style={{ margin: "28px 0 34px" }}>
          <p style={{ color: "#d7bd8a", letterSpacing: ".16em", fontSize: 11, fontWeight: 800 }}>INTEGRATED INTELLIGENCE AGENT</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "clamp(32px,5vw,52px)", fontWeight: 500, margin: "8px 0 10px" }}>Your tools. One workspace.</h1>
          <p style={{ color: "#aaa69b", maxWidth: 700, lineHeight: 1.7 }}>Explore business tools, learning tools and shared IIA experiences. Tools marked Planned are part of the product roadmap and are not yet available for production use.</p>
        </header>
        <div style={{ display: "grid", gap: 28 }}>
          {groups.map((group) => (
            <section key={group.title} style={{ border: "1px solid #302e27", background: "#10110f", borderRadius: 18, padding: "22px" }}>
              <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 500, margin: "0 0 7px" }}>{group.title}</h2>
              <p style={{ color: "#aaa69b", margin: "0 0 18px", lineHeight: 1.6 }}>{group.description}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,250px),1fr))", gap: 12 }}>
                {group.tools.map(([name, description, state, href]) => (
                  <article key={name} style={{ border: "1px solid #302e27", background: "#151611", borderRadius: 13, padding: 17, display: "flex", flexDirection: "column", minHeight: 155 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                      <h3 style={{ margin: 0, fontSize: 16 }}>{name}</h3>
                      <span style={{ color: state === "available" ? "#c8d8b1" : "#d7bd8a", background: state === "available" ? "#20291d" : "#30291e", borderRadius: 20, padding: "4px 8px", fontSize: 10, whiteSpace: "nowrap" }}>{state === "available" ? "Available" : "Planned"}</span>
                    </div>
                    <p style={{ color: "#aaa69b", fontSize: 13, lineHeight: 1.55, margin: "12px 0 16px" }}>{description}</p>
                    <div style={{ marginTop: "auto" }}>
                      {state === "available" && href ? <Link href={href} style={{ color: "#e4c995", textDecoration: "none", fontWeight: 700, fontSize: 13 }}>Open tool →</Link> : <span style={{ color: "#777368", fontSize: 12 }}>Not available yet</span>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
