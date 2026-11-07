export type GeminiTextRequest = {
  systemInstruction?: string;
  prompt: string;
  maxOutputTokens?: number;
  temperature?: number;
  webSearch?: boolean;
};

export type GroundedSource = {
  url: string;
  title: string;
};

export type GeminiTextResponse = {
  text: string;
  model: string;
  sources: GroundedSource[];
  searchQueries: string[];
};

export interface AiProvider {
  readonly provider: "google-gemini";
  generateText(request: GeminiTextRequest): Promise<GeminiTextResponse>;
}
