# Dia4AI self-hosted model API — implementation plan

## Current repository facts

- The existing application is a Next.js + Express/TypeScript modular monolith.
- The current chat provider implementation calls Gemini directly from `apps/server/src/services/gemini.service.ts`.
- Production uses the existing app container on host loopback port 3001; StudyPDF uses host port 3000.
- The deployment runbook requires manual approval and must remain unchanged for this initial model API work.
- The VPS is reported to have under 8 GB RAM; GPU availability is unknown.

## Initial architecture

```
External API client
      |
      | HTTPS (reverse proxy to loopback :3002)
      v
Dia Model API gateway (Node 22, bearer key, request cap, concurrency cap)
      |
      | private Docker network
      v
llama.cpp server (CPU-only, GGUF model, context 2048, parallel 1)
```

The existing Dia4AI app is not modified or restarted by this optional stack. The llama.cpp port is not published to the host. The gateway binds to 127.0.0.1:3002 only.

## Hardware-first model policy

Do not download or launch a model until current VPS memory, CPU, disk headroom and GPU status are verified. Under 8 GB total RAM is a tight budget because the existing website, database, operating system and model runtime share the machine.

First candidate for a constrained CPU VPS: Qwen3-0.6B GGUF Q4_K_M, only after verifying the exact upstream model repository, file name, license and checksum. A 1.7B model is a later benchmark candidate only if measured free memory supports it. The model file size is not the same as total runtime RAM.

## Initial API service

The first implementation is in `services/model-api`:
- `GET /health`
- `GET /v1/models` (bearer-key protected)
- `POST /v1/chat/completions` (bearer-key protected; streaming supported)
- 1 MiB request limit, one concurrent inference request by default, bounded upstream timeout.
- No prompt logging or credential logging.

This is an API gateway to an open-weight model runtime; it is not a newly trained foundation model.

## Safe activation and deployment gates

1. Run syntax and API tests locally.
2. Inspect actual VPS RAM, CPU, free disk and GPU availability.
3. Verify the chosen model's license, exact GGUF artifact and checksum.
4. Test inference on a non-production machine or isolated VPS window.
5. Measure peak RSS, tokens/second, time-to-first-token and quality on representative tasks.
6. Review authentication, TLS, firewall, rate limits, abuse controls and log redaction.
7. Only after explicit user approval, plan reverse-proxy routing and production activation.

Do not run `docker compose down -v`, alter the existing compose file, change the current app deployment workflow, migrate the production database, or restart production services as part of this work.
