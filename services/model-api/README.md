# Dia4AI Model API (initial service)

A small authenticated OpenAI-compatible gateway for a private llama.cpp server. It is deliberately separate from the existing Dia4AI application.

## Endpoints

- `GET /health` — liveness only; does not prove the model is ready.
- `GET /v1/models` — authenticated model alias.
- `POST /v1/chat/completions` — authenticated chat proxy, including streaming.

The gateway requires `Authorization: Bearer <DIA_MODEL_API_KEY>`. Use a randomly generated secret of at least 32 bytes. Never commit it or place it in browser code.

## Runtime configuration

- `DIA_MODEL_API_KEY` — required, at least 32 bytes.
- `LLAMA_SERVER_URL` — defaults to `http://llama:8080`.
- `DIA_MODEL_ID` — public alias, defaults to `dia-local`.
- `LLAMA_MODEL_ALIAS` — upstream alias, defaults to `local-model`.
- `MAX_CONCURRENT_REQUESTS` — defaults to 2; keep this low on a small CPU VPS.

The gateway limits JSON request bodies to 1 MiB and upstream inference to 120 seconds. It does not store prompts or API keys.

## Current limitations

This is an initial API gateway, not a trained model. llama.cpp supplies inference. The current service exposes chat completions and model listing; embeddings, per-user keys, durable usage accounting, quotas, audit logs, RAG and tool execution are not implemented yet.

Do not expose the llama.cpp port publicly. Put the gateway behind TLS and an appropriate network firewall before allowing external clients. The included compose file binds the gateway to loopback only.
