import type { KnowledgeChunk } from "./chunking";

const STOP_WORDS = new Set(["the","and","for","with","from","that","this","what","when","where","which","does","about","explain","please","into","have","are","was","can"]);

export function retrieveKnowledge(chunks: KnowledgeChunk[], question: string, limit = 8): KnowledgeChunk[] {
  const terms = [...new Set((question.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((term) => !STOP_WORDS.has(term)))];
  if (!terms.length) return chunks.slice(0, limit);

  const ranked = chunks.map((chunk, index) => {
    const lower = chunk.text.toLowerCase();
    let score = 0;
    for (const term of terms) score += Math.min(lower.split(term).length - 1, 5) * (term.length >= 7 ? 2 : 1);
    return { chunk, index, score };
  });

  return ranked
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((item) => item.chunk);
}
