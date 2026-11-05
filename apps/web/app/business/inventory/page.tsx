'use client';

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Workspace = { id: string; name: string; role: "owner" | "editor" | "viewer" };
type InventoryItem = {
  id: string; workspaceId: string; sku: string; name: string; description: string;
  quantity: number; unit: string; reorderLevel: number; cost: number; price: number;
  updatedAt: string;
};

const panel: React.CSSProperties = { border: "1px solid #dbe2ea", borderRadius: 14, padding: 18, background: "#fff" };
const field: React.CSSProperties = { width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 8, font: "inherit" };
const button: React.CSSProperties = { padding: "10px 14px", border: 0, borderRadius: 8, background: "#172033", color: "#fff", fontWeight: 700, cursor: "pointer" };

export default function InventoryPage() {
  const [token, setToken] = useState("");
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceId, setWorkspaceId] = useState("");
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ sku: "", name: "", description: "", quantity: "0", unit: "unit", reorderLevel: "0", cost: "0", price: "0" });

  const headers = useCallback(() => ({ authorization: `Bearer ${token}`, "content-type": "application/json" }), [token]);

  const loadItems = useCallback(async (selectedWorkspace: string) => {
    if (!token || !selectedWorkspace) return;
    const response = await fetch(`/api/inventory?workspaceId=${encodeURIComponent(selectedWorkspace)}`, { headers: headers(), cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || "Could not load inventory.");
    setItems(Array.isArray(payload.items) ? payload.items : []);
  }, [headers, token]);

  useEffect(() => {
    const storedToken = window.sessionStorage.getItem("iia_token") || "";
    setToken(storedToken);
    if (!storedToken) { setLoading(false); return; }
    let active = true;
    void (async () => {
      try {
        const response = await fetch("/api/workspaces", { headers: { authorization: `Bearer ${storedToken}` }, cache: "no-store" });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || "Could not load workspaces.");
        const available = Array.isArray(payload.workspaces) ? payload.workspaces : [];
        if (!active) return;
        setWorkspaces(available);
        if (available[0]?.id) setWorkspaceId(available[0].id);
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load inventory.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!token || !workspaceId) return;
    let active = true;
    setLoading(true);
    void loadItems(workspaceId).catch(failure => {
      if (active) setError(failure instanceof Error ? failure.message : "Could not load inventory.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadItems, token, workspaceId]);

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workspaceId || !form.name.trim()) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/inventory", {
        method: "POST", headers: headers(),
        body: JSON.stringify({
          workspaceId, sku: form.sku, name: form.name, description: form.description,
          quantity: Number(form.quantity), unit: form.unit, reorderLevel: Number(form.reorderLevel),
          cost: Number(form.cost), price: Number(form.price),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "Could not save inventory item.");
      setItems(current => [payload.item, ...current]);
      setForm({ sku: "", name: "", description: "", quantity: "0", unit: "unit", reorderLevel: "0", cost: "0", price: "0" });
      setNotice("Inventory item added.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save inventory item.");
    } finally { setSaving(false); }
  }

  async function removeItem(itemId: string) {
    if (!window.confirm("Delete this inventory item?")) return;
    setError(""); setNotice("");
    try {
      const response = await fetch(`/api/inventory/${encodeURIComponent(itemId)}`, { method: "DELETE", headers: headers() });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "Only the workspace owner can delete inventory items.");
      setItems(current => current.filter(item => item.id !== itemId));
      setNotice("Inventory item deleted.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not delete inventory item.");
    }
  }

  const selectedRole = workspaces.find(workspace => workspace.id === workspaceId)?.role;
  const canWrite = selectedRole === "owner" || selectedRole === "editor";

  return (
    <main style={{ maxWidth: 1120, margin: "0 auto", padding: 24, minHeight: "100vh", background: "#f7f9fc", color: "#172033", fontFamily: "Arial, sans-serif" }}>
      <p><Link href="/business">← Business space</Link></p>
      <header style={{ margin: "24px 0" }}>
        <p style={{ color: "#526071", fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>IIA BUSINESS</p>
        <h1 style={{ marginBottom: 8 }}>Inventory management</h1>
        <p style={{ color: "#526071" }}>Track stock, reorder thresholds, unit costs and selling prices inside the selected workspace.</p>
      </header>

      {!token && !loading ? <section style={panel}><h2>Sign in required</h2><p>Your inventory is available after signing in.</p><Link href="/login">Sign in</Link></section> : null}
      {error ? <p role="alert" style={{ color: "#b91c1c" }}>{error}</p> : null}
      {notice ? <p role="status" style={{ color: "#166534" }}>{notice}</p> : null}

      {token ? <>
        <section style={{ ...panel, marginBottom: 16 }}>
          <label htmlFor="workspace" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>Workspace</label>
          <select id="workspace" value={workspaceId} onChange={event => setWorkspaceId(event.target.value)} style={{ ...field, maxWidth: 420 }}>
            {workspaces.map(workspace => <option key={workspace.id} value={workspace.id}>{workspace.name} · {workspace.role}</option>)}
          </select>
        </section>

        {canWrite ? <section style={{ ...panel, marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Add inventory item</h2>
          <form onSubmit={addItem} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
            <input aria-label="Item name" placeholder="Item name *" required maxLength={160} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} style={field} />
            <input aria-label="SKU" placeholder="SKU" maxLength={80} value={form.sku} onChange={event => setForm({ ...form, sku: event.target.value })} style={field} />
            <input aria-label="Description" placeholder="Description" maxLength={1000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} style={field} />
            <input aria-label="Quantity" type="number" min="0" step="any" placeholder="Quantity" value={form.quantity} onChange={event => setForm({ ...form, quantity: event.target.value })} style={field} />
            <input aria-label="Unit" placeholder="Unit" maxLength={40} value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} style={field} />
            <input aria-label="Reorder level" type="number" min="0" step="any" placeholder="Reorder level" value={form.reorderLevel} onChange={event => setForm({ ...form, reorderLevel: event.target.value })} style={field} />
            <input aria-label="Unit cost" type="number" min="0" step="any" placeholder="Unit cost" value={form.cost} onChange={event => setForm({ ...form, cost: event.target.value })} style={field} />
            <input aria-label="Selling price" type="number" min="0" step="any" placeholder="Selling price" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} style={field} />
            <button type="submit" disabled={saving || !workspaceId} style={button}>{saving ? "Saving…" : "Add item"}</button>
          </form>
        </section> : null}

        <section style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <h2 style={{ marginTop: 0 }}>Stock records</h2><span style={{ color: "#526071" }}>{items.length} items</span>
          </div>
          {loading ? <p role="status">Loading inventory…</p> : items.length === 0 ? <p style={{ color: "#526071" }}>No inventory items in this workspace yet.</p> : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 760 }}>
                <thead><tr>{["Item", "SKU", "Stock", "Reorder at", "Unit cost", "Price", "Status", ""].map(label => <th key={label} style={{ padding: 10, borderBottom: "1px solid #dbe2ea" }}>{label}</th>)}</tr></thead>
                <tbody>{items.map(item => <tr key={item.id}>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}><strong>{item.name}</strong><div style={{ color: "#64748b", fontSize: 12 }}>{item.description}</div></td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}>{item.sku || "—"}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}>{item.quantity} {item.unit}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}>{item.reorderLevel}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}>{item.cost.toFixed(2)}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}>{item.price.toFixed(2)}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4", color: item.quantity <= item.reorderLevel ? "#b45309" : "#166534" }}>{item.quantity <= item.reorderLevel ? "Reorder" : "In stock"}</td>
                  <td style={{ padding: 10, borderBottom: "1px solid #edf0f4" }}>{selectedRole === "owner" ? <button type="button" onClick={() => void removeItem(item.id)} style={{ ...button, background: "#991b1b" }}>Delete</button> : null}</td>
                </tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      </> : null}
    </main>
  );
}
