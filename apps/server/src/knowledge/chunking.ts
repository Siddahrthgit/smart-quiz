export type KnowledgeChunk = {
  id: string;
  documentId: string;
  page: number;
  text: string;
  start: number;
  end: number;
};

export function chunkDocumentPages(
  documentId: string,
  pages: Array<{ page: number; text: string }>,
  chunkSize = 1200,
  overlap = 180,
): KnowledgeChunk[] {
  const safeSize = Math.max(200, Math.min(chunkSize, 6000));
  const safeOverlap = Math.max(0, Math.min(overlap, safeSize - 1));
  const chunks: KnowledgeChunk[] = [];

  for (const page of pages) {
    const text = page.text.trim();
    if (!text) continue;
    let start = 0;
    while (start < text.length) {
      const end = Math.min(text.length, start + safeSize);
      chunks.push({
        id: `${documentId}-p${page.page}-${start}`,
        documentId,
        page: page.page,
        text: text.slice(start, end),
        start,
        end,
      });
      if (end === text.length) break;
      start = end - safeOverlap;
    }
  }
  return chunks;
}
