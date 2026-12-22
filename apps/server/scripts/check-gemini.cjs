#!/usr/bin/env node
"use strict";

const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
const primary = String(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim();
const candidates = [...new Set([primary, "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"].filter(Boolean))];

function safeMessage(value) {
  return String(value || "Unknown provider error")
    .replaceAll(apiKey, "[REDACTED]")
    .replace(/[\r\n\t]+/g, " ")
    .slice(0, 500);
}
function emit(value, exitCode) {
  process.stdout.write(JSON.stringify(value, null, 2) + "\n");
  process.exitCode = exitCode;
}

async function main() {
  if (!apiKey) {
    emit({ ok: false, stage: "configuration", message: "GEMINI_API_KEY is not configured. Add it to the server environment; never put it in browser code or commit it." }, 1);
    return;
  }

  const listResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(apiKey), {
    signal: AbortSignal.timeout(20000),
  }).catch((error) => ({ ok: false, status: 0, json: async () => ({ error: { message: safeMessage(error.message) } }) }));

  if (!listResponse.ok) {
    const payload = await listResponse.json().catch(() => ({}));
    emit({ ok: false, stage: "models.list", httpStatus: listResponse.status, message: safeMessage(payload.error?.message) }, 1);
    return;
  }

  const listing = await listResponse.json();
  const supported = new Set((listing.models || [])
    .filter((model) => (model.supportedGenerationMethods || []).includes("generateContent"))
    .map((model) => String(model.name || "").replace(/^models\//, "")));

  const attempts = [];
  for (const model of candidates) {
    if (supported.size && !supported.has(model)) {
      attempts.push({ model, stage: "models.list", result: "not-listed-for-generateContent" });
      continue;
    }
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with exactly: DIA4AI_GEMINI_OK" }] }],
        generationConfig: { maxOutputTokens: 24 },
      }),
      signal: AbortSignal.timeout(20000),
    }).catch((error) => ({ ok: false, status: 0, json: async () => ({ error: { message: safeMessage(error.message) } }) }));

    const payload = await response.json().catch(() => ({}));
    if (response.ok) {
      const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim() || "";
      emit({ ok: true, stage: "generateContent", model, responseText: text, attempts }, 0);
      return;
    }

    const message = safeMessage(payload.error?.message);
    attempts.push({ model, stage: "generateContent", httpStatus: response.status, message });
    if (response.status === 400 || response.status === 401) break;
  }

  emit({
    ok: false,
    stage: "generateContent",
    message: "No configured Gemini model completed a minimal text request. Check the API key's Google Cloud project, model access, billing/quota and the provider errors below.",
    attempts,
  }, 1);
}

main().catch((error) => {
  emit({ ok: false, stage: "runtime", message: safeMessage(error?.message) }, 1);
});
