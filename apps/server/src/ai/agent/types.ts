export type ToolRisk = "read" | "write" | "destructive";

export type ToolDefinition<Input = unknown, Output = unknown> = {
  id: string;
  description: string;
  risk: ToolRisk;
  requiresConfirmation: boolean;
  timeoutMs: number;
  maxRetries: number;
  input: (value: unknown) => Input;
  execute: (input: Input, context: ToolExecutionContext) => Promise<Output> | Output;
};

export type ToolExecutionContext = {
  userId: string;
  requestId: string;
  confirmed: boolean;
};

export class ToolExecutionError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = "ToolExecutionError";
  }
}
