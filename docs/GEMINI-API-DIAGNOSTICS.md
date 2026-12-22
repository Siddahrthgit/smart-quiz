# Gemini API diagnostics

Dia4AI uses Google Gemini only. The diagnostic command checks server-side model access without changing application data or exposing the API key.

## Run the check

From the repository root:

```sh
npm --workspace @smart-quiz/server run gemini:check
```

Or from apps/server:

```sh
npm run gemini:check
```

The command requires GEMINI_API_KEY in the server environment. It:
1. Calls the Gemini Models API and lists configured candidate models that advertise generateContent.
2. Sends a minimal text-only request to the configured primary model.
3. Tries the configured fallback candidates when the primary fails.
4. Prints the selected model or sanitized HTTP/provider errors.

The API key is never printed. The request is a minimal text test; it does not use Google Search grounding, image input, document context or paid third-party services.

## Interpret the result

- **Configuration / missing key:** set GEMINI_API_KEY in the server environment. Do not put it in browser variables, source code or logs.
- **401:** verify the key is valid and belongs to the intended Google AI Studio / Google Cloud project.
- **403:** inspect API-key restrictions, project permissions, model access and billing configuration.
- **404 / NOT_FOUND:** the key may list a model that the project cannot invoke, or the model ID may not be available to that project. Use a currently supported Gemini model and verify with generateContent, not models.list alone.
- **429 / RESOURCE_EXHAUSTED:** inspect the exact provider message and the project's model-specific RPM, TPM, RPD and grounding quotas. Do not assume every 429 is the same quota.
- **503 / UNAVAILABLE or timeout:** retry with bounded exponential backoff and inspect provider status; do not create unbounded retries.
- **Text succeeds but web search fails:** text generation and Google Search grounding are separate capabilities and quota pools. This command does not test grounding. Check grounding availability and billing tier separately.

## Release policy

A passing text diagnostic proves only that one text-generation request succeeded at that moment. It does not prove that:
- Google Search grounding is enabled or available
- large context/document extraction works
- rate limits are sufficient for production traffic
- model fallback works under sustained load
- the application is production-ready

Before launch, test the actual chat, document, planning and grounded-search workflows with bounded prompts, usage limits, provider error handling and server-side logs. Never log the API key or user secrets.
