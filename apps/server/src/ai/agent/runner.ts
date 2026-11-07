import { getTool } from "./registry";
import { ToolExecutionError, type ToolExecutionContext } from "./types";

async function executeWithTimeout(
  tool: ReturnType<typeof getTool> & {},
  input: unknown,
  context: ToolExecutionContext,
): Promise<unknown> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve().then(() => tool.execute(input, context)),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new ToolExecutionError("Tool timed out.", 504)),
          tool.timeoutMs,
        );
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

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

  // Retrying a write or destructive action can duplicate side effects. Until
  // tools expose and enforce idempotency keys, retries are read-only only.
  const retryBudget = tool.risk === "read" ? tool.maxRetries : 0;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retryBudget; attempt += 1) {
    try {
      return await executeWithTimeout(tool, input, context);
    } catch (error) {
      lastError = error;
      if (attempt >= retryBudget) break;
    }
  }
  throw lastError instanceof Error ? lastError : new ToolExecutionError("Tool execution failed.", 502);
}
