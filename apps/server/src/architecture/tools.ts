export type ToolDefinition = {
  id: string;
  name: string;
  version: string;
  description: string;
  sideEffect: "none" | "reversible" | "external";
  timeoutMs: number;
  retryable: boolean;
};

const tools: readonly ToolDefinition[] = [
  {
    id: "tool.gemini.book",
    name: "Gemini book generation",
    version: "1.0.0",
    description: "Generates a concise short-form manuscript draft within the shared Gemini provider output budget.",
    sideEffect: "none",
    timeoutMs: 45000,
    retryable: true,
  },
  {
    id: "tool.gemini.text",
    name: "Gemini text generation",
    version: "1.0.0",
    description: "Server-side Gemini text generation through the shared provider service.",
    sideEffect: "none",
    timeoutMs: 45000,
    retryable: true,
  },
];

function validateTool(tool: ToolDefinition) {
  if (!tool.id || !tool.name || !tool.version) throw new Error("Invalid tool definition.");
  if (tool.timeoutMs < 1000) throw new Error(`Invalid timeout for ${tool.id}.`);
}

tools.forEach(validateTool);

export function getTool(id: string) {
  return tools.find((tool) => tool.id === id);
}

export function listTools() {
  return tools.map((tool) => ({ ...tool }));
}
