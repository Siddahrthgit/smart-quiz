export type GeminiPayload = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
    groundingMetadata?: {
      webSearchQueries?: string[];
      groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
    };
  }>;
  error?: { message?: string; status?: string };
};

export type GeminiGenerateOptions = {
  apiKey: string;
  primaryModel: string;
  fallbackModels?: string[];
  requestBody: Record<string, unknown>;
  timeoutMs?: number;
  logContext?: string;
};

export type GeminiGenerateResult = {
  model: string;
  payload: GeminiPayload;
};

export class GeminiProviderError extends Error {
  readonly status?: number;
  readonly model?: string;
  readonly providerMessage?: string;

  constructor(message: string, details: { status?: number; model?: string; providerMessage?: string } = {}) {
    super(message);
    this.name = "GeminiProviderError";
    this.status = details.status;
    this.model = details.model;
    this.providerMessage = details.providerMessage;
  }
}

const RETRYABLE_HTTP_STATUSES = new Set([404, 429, 500, 502, 503, 504]);

/**
 * Shared Gemini REST client. It retries only network/time-out failures and
 * model/quota/transient service errors. Invalid credentials and malformed
 * requests fail immediately. API keys and request bodies are never logged.
 */
export async function generateGeminiContent(
  options: GeminiGenerateOptions,
): Promise<GeminiGenerateResult> {
  const apiKey = options.apiKey.trim();
  if (!apiKey) throw new GeminiProviderError("Gemini API key is not configured.");
  const primaryModel = options.primaryModel.trim();
  if (!primaryModel) throw new GeminiProviderError("Gemini model is not configured.");

  const models = [...new Set([primaryModel, ...(options.fallbackModels ?? [])]
    .map((model) => model.trim())
    .filter(Boolean))];
  const timeoutMs = Math.max(1_000, Math.min(options.timeoutMs ?? 30_000, 60_000));
  let lastStatus: number | undefined;
  let lastModel: string | undefined;
  let lastProviderMessage: string | undefined;
  let hadNetworkFailure = false;

  for (const model of models) {
    lastModel = model;
    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(options.requestBody),
          signal: AbortSignal.timeout(timeoutMs),
        },
      );
    } catch (error) {
      hadNetworkFailure = true;
      console.warn("Gemini provider network attempt failed", {
        context: options.logContext ?? "request",
        model,
        error: error instanceof Error ? error.name : "UnknownError",
      });
      continue;
    }

    const payload = await response.json().catch(() => ({})) as GeminiPayload;
    if (response.ok) return { model, payload };

    lastStatus = response.status;
    lastProviderMessage = typeof payload.error?.message === "string"
      ? payload.error.message.slice(0, 300)
      : undefined;
    console.warn("Gemini provider attempt failed", {
      context: options.logContext ?? "request",
      model,
      status: response.status,
      providerMessage: lastProviderMessage,
    });

    if (!RETRYABLE_HTTP_STATUSES.has(response.status)) break;
  }

  const message = lastStatus === 429
    ? "Gemini quota or rate limit was reached for all attempted models."
    : lastStatus === 401 || lastStatus === 403
      ? "Gemini authentication or permission check failed."
      : lastStatus === 404
        ? "No attempted Gemini model was found or available."
        : lastStatus !== undefined && lastStatus >= 500
          ? "Gemini is temporarily unavailable across the attempted models."
          : hadNetworkFailure && lastStatus === undefined
            ? "Gemini could not be reached across the attempted models."
            : "Gemini rejected the request.";

  throw new GeminiProviderError(message, {
    status: lastStatus,
    model: lastModel,
    providerMessage: lastProviderMessage,
  });
}
