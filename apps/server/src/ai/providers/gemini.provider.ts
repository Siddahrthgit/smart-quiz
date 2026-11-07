import type { AiProvider, GeminiTextRequest, GeminiTextResponse } from "./types";

type GeminiPayload = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    groundingMetadata?: {
      webSearchQueries?: string[];
      groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
    };
  }>;
  error?: { message?: string };
};

export class GeminiProvider implements AiProvider {
  readonly provider = "google-gemini" as const;

  async generateText(request: GeminiTextRequest): Promise<GeminiTextResponse> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("Gemini provider is not configured.");

    const configuredModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const searchModel = process.env.GEMINI_WEB_SEARCH_MODEL || "gemini-2.5-flash-lite";
    const models = [...new Set(request.webSearch
      ? [searchModel, "gemini-2.5-flash"]
      : [configuredModel, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite"])];

    let lastStatus = 502;
    let lastMessage = "Gemini request failed.";
    for (const model of models) {
      const body: Record<string, unknown> = {
        systemInstruction: { parts: [{ text: request.systemInstruction || "You are IIA. Be accurate, honest about uncertainty, and do not claim actions you did not perform." }] },
        contents: [{ role: "user", parts: [{ text: request.prompt }] }],
        generationConfig: {
          temperature: request.temperature ?? 0.2,
          maxOutputTokens: Math.min(Math.max(request.maxOutputTokens ?? 2048, 64), 4096),
        },
      };
      if (request.webSearch) body.tools = [{ google_search: {} }];

      let response: Response;
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(30_000),
          },
        );
      } catch {
        lastStatus = 504;
        lastMessage = "Gemini request timed out or could not be reached.";
        continue;
      }

      const payload = (await response.json().catch(() => ({}))) as GeminiPayload;
      if (!response.ok) {
        lastStatus = response.status;
        lastMessage = payload.error?.message || "Gemini rejected the request.";
        if (![404, 429, 500, 502, 503, 504].includes(response.status)) break;
        continue;
      }

      const candidate = payload.candidates?.[0];
      const text = candidate?.content?.parts?.map((part) => part.text || "").join("").trim();
      if (!text) throw new Error("Gemini returned no text.");

      const sources = (candidate?.groundingMetadata?.groundingChunks || [])
        .map((chunk) => chunk.web)
        .filter((web): web is { uri: string; title?: string } => typeof web?.uri === "string" && (web.uri.startsWith("https://") || web.uri.startsWith("http://")))
        .filter((web, index, all) => all.findIndex((item) => item.uri === web.uri) === index)
        .slice(0, 8)
        .map((web) => ({ url: web.uri, title: web.title || web.uri }));

      return { text, model, sources, searchQueries: candidate?.groundingMetadata?.webSearchQueries || [] };
    }

    const error = new Error(lastMessage);
    Object.assign(error, { status: lastStatus });
    throw error;
  }
}
