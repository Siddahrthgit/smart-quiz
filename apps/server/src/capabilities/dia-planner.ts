import { listCapabilities, type CapabilityDefinition } from "./registry";

export type CapabilityMatch = {
  id: string;
  name: string;
  status: CapabilityDefinition["status"];
  category: CapabilityDefinition["category"];
  score: number;
  reason: string;
};

const TERMS: Record<string, string[]> = {
  "IIA-0001": ["chat", "question", "explain", "help", "general", "conversation"],
  "IIA-0012": ["book", "chapter", "manuscript", "textbook", "guide"],
  "IIA-0013": ["boq", "quantity", "takeoff", "estimate", "bill of quantities", "measurement"],
  "IIA-0014": ["qaqc", "quality", "inspection", "ncr", "nonconformance", "checklist", "concrete test"],
  "IIA-0015": ["method statement", "construction method", "site report", "progress report", "work sequence"],
  "IIA-0016": ["research", "evidence", "sources", "citation", "compare", "verify"],
  "IIA-0017": ["write", "rewrite", "cv", "resume", "letter", "professional document"],
  "IIA-0018": ["marketing", "campaign", "advertising", "social media", "content calendar"],
  "IIA-0019": ["code", "coding", "software", "program", "debug", "api", "website", "app"],
  "IIA-0020": ["design", "brand", "logo", "layout", "visual", "creative"],
  "IIA-0021": ["listing", "for sale", "sell", "product description", "marketplace", "advertise"],
  "IIA-0002": ["pdf", "document question", "study document"],
  "IIA-0003": ["quiz", "exam questions", "multiple choice"],
  "IIA-0004": ["flashcard", "revision cards"],
  "IIA-0005": ["study plan", "study schedule"],
  "IIA-0006": ["mock exam", "practice exam", "timed test"],
  "IIA-0007": ["business review", "contract review", "risk review"],
  "IIA-0008": ["rewrite document", "business rewrite"],
  "IIA-0009": ["proposal", "formal report", "business report"],
  "IIA-0010": ["meeting notes", "meeting actions", "action items"],
  "IIA-0011": ["spreadsheet", "excel", "workbook", "tabular data"],
};

export function matchDiaCapabilities(task: string, limit = 3): CapabilityMatch[] {
  const normalized = ` ${task.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
  if (!normalized.trim()) return [];
  const words = new Set(normalized.split(/\s+/));
  const matches = listCapabilities().map((capability) => {
    const terms = TERMS[capability.id] ?? [];
    const hits = terms.filter((term) => {
      const normalizedTerm = term.toLowerCase();
      const termWords = normalizedTerm.split(/\s+/);
      if (termWords.length === 1) return words.has(normalizedTerm);
      // Match a phrase only when its words occur consecutively; avoid loose
      // substring/word-set matches that can route unrelated tasks incorrectly.
      return normalized.includes(` ${normalizedTerm} `);
    });
    const score = hits.reduce((total, term) => total + (term.includes(" ") ? 3 : 2), 0);
    return {
      id: capability.id,
      name: capability.name,
      status: capability.status,
      category: capability.category,
      score,
      reason: hits.length ? `Matched task terms: ${hits.slice(0, 3).join(", ")}` : "",
    };
  }).filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, Math.max(1, Math.min(5, Math.floor(limit))));
  return matches;
}
