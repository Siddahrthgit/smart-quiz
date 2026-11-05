'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type CellValue = string;
type Sheet = CellValue[][];

const initialSheet: Sheet = [
  ['Item', 'Quantity', 'Unit price', 'Total'],
  ['Office chairs', '4', '85', '=B2*C2'],
  ['Desks', '2', '160', '=B3*C3'],
  ['Monitor stands', '5', '24', '=B4*C4'],
  ['','','Grand total','=SUM(D2:D4)'],
];

function columnName(index: number) {
  let value = index + 1;
  let label = '';
  while (value > 0) {
    const remainder = (value - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    value = Math.floor((value - 1) / 26);
  }
  return label;
}

function parseRef(ref: string): [number, number] | null {
  const match = /^([A-Z]+)([1-9][0-9]*)$/i.exec(ref.trim());
  if (!match) return null;
  let col = 0;
  for (const char of match[1].toUpperCase()) col = col * 26 + char.charCodeAt(0) - 64;
  return [Number(match[2]) - 1, col - 1];
}

function calculate(sheet: Sheet, row: number, col: number, stack = new Set<string>()): string {
  const key = `${columnName(col)}${row + 1}`;
  if (stack.has(key)) return '#CYCLE!';
  const raw = sheet[row]?.[col] ?? '';
  if (!raw.startsWith('=')) return raw;
  const next = new Set(stack).add(key);
  const expression = raw.slice(1).trim();
  const sum = /^SUM\(([A-Z]+[1-9][0-9]*):([A-Z]+[1-9][0-9]*)\)$/i.exec(expression);
  if (sum) {
    const start = parseRef(sum[1]);
    const end = parseRef(sum[2]);
    if (!start || !end) return '#REF!';
    let total = 0;
    for (let r = Math.min(start[0], end[0]); r <= Math.max(start[0], end[0]); r++) {
      for (let c = Math.min(start[1], end[1]); c <= Math.max(start[1], end[1]); c++) {
        const value = Number(calculate(sheet, r, c, next));
        if (!Number.isFinite(value)) return '#VALUE!';
        total += value;
      }
    }
    return String(total);
  }
  const product = /^([A-Z]+[1-9][0-9]*)\s*\*\s*([A-Z]+[1-9][0-9]*)$/i.exec(expression);
  if (product) {
    const a = parseRef(product[1]);
    const b = parseRef(product[2]);
    if (!a || !b) return '#REF!';
    const left = Number(calculate(sheet, a[0], a[1], next));
    const right = Number(calculate(sheet, b[0], b[1], next));
    return Number.isFinite(left) && Number.isFinite(right) ? String(left * right) : '#VALUE!';
  }
  if (/^-?\d+(\.\d+)?$/.test(expression)) return expression;
  return '#NAME?';
}

export default function BusinessStudioPage() {
  const [sheet, setSheet] = useState<Sheet>(initialSheet);
  const [activeCell, setActiveCell] = useState<[number, number]>([1, 0]);
  const [status, setStatus] = useState('Unsaved local draft');
  const [mode, setMode] = useState('Spreadsheet');
  const [token, setToken] = useState('');
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [spreadsheetWorkspaceId, setSpreadsheetWorkspaceId] = useState('');
  const [spreadsheetName, setSpreadsheetName] = useState('Business spreadsheet');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const savedToken = window.sessionStorage.getItem('iia_token') || '';
    setToken(savedToken);
    if (!savedToken) { setStatus('Sign in to save spreadsheets to your IIA account.'); return; }
    let active = true;
    fetch('/api/spreadsheets', { headers: { authorization: `Bearer ${savedToken}` }, cache: 'no-store' })
      .then(async response => { const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.message || 'Could not load spreadsheets.'); return data; })
      .then(data => { const first = Array.isArray(data) ? data[0] : data.spreadsheets?.[0]; if (!active || !first) return; setSpreadsheetId(first.id); setSpreadsheetWorkspaceId(first.workspaceId || ''); setSpreadsheetName(first.name || 'Business spreadsheet'); const firstSheet = first.sheets?.[0]; if (firstSheet?.rows) setSheet(firstSheet.rows); setStatus('Loaded from your IIA account'); })
      .catch(error => { if (active) setStatus(error instanceof Error ? error.message : 'Could not load saved spreadsheet.'); });
    return () => { active = false; };
  }, []);

  async function saveSpreadsheet() {
    if (!token) { setStatus('Sign in before saving to your IIA account.'); return; }
    setSaving(true);
    try {
      const accountId = JSON.parse(window.sessionStorage.getItem('iia_user') || '{}').id || undefined;
      const payload = { name: spreadsheetName.trim() || 'Business spreadsheet', workspaceId: spreadsheetWorkspaceId || accountId, sheets: [{ id: 'sheet-1', name: 'Sheet1', rows: sheet }] };
      const response = await fetch(spreadsheetId ? `/api/spreadsheets/${spreadsheetId}` : '/api/spreadsheets', { method: spreadsheetId ? 'PATCH' : 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Could not save spreadsheet.');
      const saved = data.id ? data : data.spreadsheet;
      if (saved?.id) setSpreadsheetId(saved.id);
      if (saved?.workspaceId) setSpreadsheetWorkspaceId(saved.workspaceId);
      setStatus(`Saved to your IIA account · version ${saved?.version ?? 'updated'}`);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Save failed.'); }
    finally { setSaving(false); }
  }

  const display = useMemo(() => sheet.map((row, r) => row.map((_, c) => calculate(sheet, r, c))), [sheet]);
  const [activeRow, activeCol] = activeCell;
  const activeValue = sheet[activeRow]?.[activeCol] ?? '';

  function updateCell(row: number, col: number, value: string) {
    setSheet(current => {
      const next = current.map(line => [...line]);
      while (next.length <= row) next.push([]);
      next[row][col] = value;
      return next;
    });
    setStatus('Edited · not saved to an IIA account');
  }

  function addRow() {
    setSheet(current => [...current, Array.from({ length: 6 }, () => '')]);
    setStatus('Edited · not saved to an IIA account');
  }

  function addColumn() {
    setSheet(current => current.map(row => [...row, '']));
    setStatus('Edited · not saved to an IIA account');
  }

  function downloadCsv() {
    const csv = sheet.map(row => row.map((cell, col) => {
      const value = calculate(sheet, sheet.indexOf(row), col);
      return '"' + value.replaceAll('"', '""') + '"';
    }).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'iia-business-sheet.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus('CSV exported');
  }

  const buttonStyle: React.CSSProperties = { border: '1px solid #39372e', background: '#191a16', color: '#eee8d9', padding: '9px 13px', borderRadius: 9, cursor: 'pointer' };
  const inputStyle: React.CSSProperties = { width: '100%', minWidth: 110, border: 0, outline: 'none', background: 'transparent', color: '#f4f0e7', padding: '10px 9px', font: 'inherit' };

  return (
    <main style={{ minHeight: '100vh', background: '#090a09', color: '#f4f0e7', fontFamily: 'Inter,ui-sans-serif,system-ui,sans-serif', padding: 22 }}>
      <div style={{ maxWidth: 1440, margin: '0 auto' }}>
        <nav style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 26 }}>
          <Link href="/business/workspace" style={{ color: '#dfc797', textDecoration: 'none' }}>← IIA Business</Link>
          <Link href="/app" style={{ color: '#aaa69b', textDecoration: 'none' }}>IIA Dashboard</Link>
        </nav>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 20, flexWrap: 'wrap', marginBottom: 22 }}>
          <div><p style={{ color: '#d7bd8a', fontSize: 11, letterSpacing: '.16em', fontWeight: 800 }}>IIA BUSINESS STUDIO</p><h1 style={{ fontFamily: 'Georgia,serif', fontWeight: 500, fontSize: 'clamp(30px,5vw,48px)', margin: '8px 0' }}>Create. Calculate. Design.</h1><p style={{ color: '#aaa69b', margin: 0 }}>One workspace for business documents, data and technical drawings.</p></div>
          <span style={{ color: '#b9c99d', fontSize: 12, border: '1px solid #394331', borderRadius: 20, padding: '7px 11px' }}>Account save · CSV export</span>
        </header>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {['Spreadsheet','Document','Presentation','Drawing','CAD','Civil Design'].map(item => <button key={item} onClick={() => setMode(item)} style={{ ...buttonStyle, background: mode === item ? '#d7bd8a' : '#191a16', color: mode === item ? '#211b11' : '#eee8d9', fontWeight: 700 }}>{item}</button>)}
        </div>
        {mode === 'Spreadsheet' ? <section style={{ border: '1px solid #39372e', borderRadius: 14, overflow: 'hidden', background: '#10110f' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: 13, borderBottom: '1px solid #39372e' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button style={buttonStyle} onClick={addRow}>＋ Row</button><button style={buttonStyle} onClick={addColumn}>＋ Column</button><button style={buttonStyle} onClick={() => updateCell(activeRow, activeCol, '')}>Clear cell</button></div>
            <input aria-label="Spreadsheet name" value={spreadsheetName} onChange={event => setSpreadsheetName(event.target.value)} style={{ ...inputStyle, width: 220, minWidth: 160, border: '1px solid #39372e', borderRadius: 8 }} /><button style={{ ...buttonStyle, background: '#d7bd8a', color: '#211b11', fontWeight: 800 }} onClick={() => void saveSpreadsheet()} disabled={saving}>{saving ? 'Saving…' : 'Save to IIA'}</button><button style={buttonStyle} onClick={downloadCsv}>Export CSV ↓</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid #39372e', color: '#aaa69b', fontSize: 12 }}>
            <strong style={{ color: '#e8d3aa', minWidth: 42 }}>{columnName(activeCol)}{activeRow + 1}</strong><span style={{ borderLeft: '1px solid #39372e', paddingLeft: 10 }}>fx</span><input aria-label="Formula bar" value={activeValue} onChange={event => updateCell(activeRow, activeCol, event.target.value)} style={{ ...inputStyle, border: '1px solid #39372e', borderRadius: 7, padding: 8 }} />
          </div>
          <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 680, tableLayout: 'fixed' }}>
            <thead><tr><th style={{ width: 48, background: '#191a16', border: '1px solid #39372e' }}>#</th>{Array.from({ length: Math.max(6, ...sheet.map(row => row.length)) }, (_, col) => <th key={col} style={{ background: '#191a16', color: '#d7bd8a', border: '1px solid #39372e', padding: 9 }}>{columnName(col)}</th>)}</tr></thead>
            <tbody>{Array.from({ length: Math.max(12, sheet.length) }, (_, row) => <tr key={row}><th style={{ background: '#191a16', color: '#aaa69b', border: '1px solid #39372e', fontWeight: 500 }}>{row + 1}</th>{Array.from({ length: Math.max(6, ...sheet.map(line => line.length)) }, (_, col) => <td key={col} onClick={() => setActiveCell([row, col])} style={{ border: '1px solid #302e27', background: activeRow === row && activeCol === col ? '#29251c' : '#10110f', padding: 0 }}><input aria-label={`Cell ${columnName(col)}${row + 1}`} value={sheet[row]?.[col] ?? ''} onFocus={() => setActiveCell([row, col])} onChange={event => updateCell(row, col, event.target.value)} style={inputStyle} /></td>)}</tr>)}</tbody>
          </table></div>
          <footer style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', padding: 12, color: '#aaa69b', fontSize: 12 }}><span>{status}</span><span>Supported formulas: =A1*B1 and =SUM(A1:A5)</span></footer>
        </section> : <section style={{ border: '1px solid #39372e', borderRadius: 14, background: '#10110f', padding: 24 }}><h2 style={{ fontFamily: 'Georgia,serif', fontWeight: 500 }}>{mode} workspace</h2><p style={{ color: '#aaa69b', lineHeight: 1.7 }}>This editor is planned and not implemented yet. The current interactive prototype is the spreadsheet. We will add each editor with its own editable native data model, import/export tests and save permissions before marking it available.</p></section>}
        <p style={{ color: '#777368', fontSize: 12, lineHeight: 1.6, marginTop: 18 }}>Spreadsheet changes can now be saved to your authenticated IIA account and versioned by the existing API. This is not a real-time collaborative spreadsheet and does not replace Excel, Microsoft Office, AutoCAD or Civil 3D.</p>
      </div>
    </main>
  );
}