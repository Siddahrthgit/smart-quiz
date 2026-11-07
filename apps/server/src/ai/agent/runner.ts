import { getTool } from "./registry";
import { ToolExecutionError, type ToolExecutionContext } from "./types";

export async function executeTool(
  toolId: string,
  rawInput: unknown,
  context: ToolExecutionContext,
): Promise<unknown> {
  const tool = getTool(toolId);
  if (!tool) throw new ToolExecutionError("Unknown tool.", 404);

  let input: unknown;
  try {
    input = tool.input(rawInput);
  } catch (error) {
    throw new ToolExecutionError(error instanceof Error ? error.message : "Invalid tool input.", 400);
  }

  if (tool.requiresConfirmation && !context.confirmed) {
    throw new ToolExecutionError("Explicit confirmation is required for this action.", 409);
  }

  let lastError: unknown;
  for (let attempt = 0; attempt <= tool.maxRetries; attempt += 1) {
    try {
      return await Promise.race([
        Promise.resolve(tool.execute(input, context)),
        new Promise((_, reject) => setTimeout(() => reject(new ToolExecutionError("Tool timed out.", 504)), tool.timeoutMs)),
      ]);
    } catch (error) {
      lastError = error;
      if (attempt >= tool.maxRetries) break;
    }
  }
  throw lastError instanceof Error ? lastError : new ToolExecutionError("Tool execution failed.", 502);
}
