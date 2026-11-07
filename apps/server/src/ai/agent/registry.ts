import type { ToolDefinition } from "./types";

const tools = new Map<string, ToolDefinition>();

export function registerTool<Input, Output>(tool: ToolDefinition<Input, Output>): void {
  if (tools.has(tool.id)) throw new Error(`Duplicate agent tool: ${tool.id}`);
  if (tool.timeoutMs < 100 || tool.timeoutMs > 30_000) throw new Error(`Invalid timeout for tool ${tool.id}`);
  if (tool.maxRetries < 0 || tool.maxRetries > 2) throw new Error(`Invalid retry budget for tool ${tool.id}`);
  tools.set(tool.id, tool as ToolDefinition);
}

export function getTool(id: string): ToolDefinition | undefined {
  return tools.get(id);
}

export function listTools(): Array<Pick<ToolDefinition, "id" | "description" | "risk" | "requiresConfirmation" | "timeoutMs" | "maxRetries">> {
  return [...tools.values()].map(({ id, description, risk, requiresConfirmation, timeoutMs, maxRetries }) => ({
    id, description, risk, requiresConfirmation, timeoutMs, maxRetries,
  }));
}
