# PocketPal iPad local-model integration

## Verified PocketPal capability

PocketPal's iOS/iPadOS app can expose the currently loaded model through an OpenAI-compatible HTTP API when its **Local API Server** feature is available and enabled.

Documented endpoints:

- `GET /v1/models`
- `POST /v1/chat/completions` (streaming and non-streaming)

Authentication uses `Authorization: Bearer <key>` when an API key is configured. The app documents a setting to allow other devices on the network; without it, the API is limited to the same device.

The App Store build lists Local API Server as a PocketPal Plus feature. Do not assume the feature is included in the user's current entitlement; verify in the app before planning around it.

## Important integration constraints

- PocketPal's documented local API does **not** send CORS headers. Browser-based Dia4AI pages cannot call it directly.
- The API is reachable from another device only when **Allow other devices on the network** is enabled.
- The iPad is normally behind Wi-Fi/mobile NAT. A VPS cannot simply connect to a private LAN address. A private overlay network or a deliberately established outbound tunnel is required.
- The model must be loaded and PocketPal's local API server must remain running. iPadOS background suspension, sleep, Wi-Fi changes and battery management can interrupt availability.
- Do not expose the PocketPal API directly to the public internet. Use a private network path and a strong API key. Never put that key in browser JavaScript or commit it to the repository.
- PocketPal documents text-only chat requests. Tool calls and image/audio payloads are not supported by this local API.

## Proposed safe topology

For an initial controlled experiment:

1. Load Qwen3-4B in PocketPal on the iPad.
2. Enable its Local API Server only if the feature is available in the user's app.
3. Configure a strong random API key inside PocketPal.
4. Keep the server restricted to the device or private network; do not use public exposure.
5. Establish a private iPad-to-VPS network path (for example, a properly configured private overlay VPN) before attempting VPS-to-iPad requests.
6. Run a health/model-list/chat smoke test from a trusted private client.
7. Measure latency, tokens/second, memory pressure, battery/thermal behavior and disconnect recovery.

## Architecture decision

The existing `services/model-api` gateway currently proxies to a private llama.cpp service inside Docker. It does **not** yet support a remote PocketPal upstream, private overlay networking, iPad discovery, or provider failover. Do not point it at PocketPal until those capabilities are designed and tested.

The existing VPS has insufficient RAM/CPU headroom to host the tested 4B model. It should remain the application/API gateway host only; inference stays on the iPad during this experiment.

## Safety and release gates

- No production deployment, reverse-proxy route, database change or service restart is authorized by this document.
- Do not modify the existing production Compose stack or deployment workflow.
- Before any production routing, implement an explicit remote-upstream configuration with strict URL validation, TLS/private-network assumptions, request timeouts, concurrency limits, authentication, secret redaction and tests.
- Treat the iPad as an intermittent development inference node, not a guaranteed 24/7 production server.
