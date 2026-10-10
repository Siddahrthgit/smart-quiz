# IIA — Integrated Intelligence Agent

IIA is the intended unified AI assistant built in this repository. The goal is a self-hostable application with a Next.js frontend and an Express/TypeScript API, packaged into one Docker deployment.

**Important:** the current branch is a starter and deployment foundation, not yet a complete production AI agent. Durable storage, a verified Gemini chat path, PDF text extraction/RAG, agent tools, and their tests still need implementation.

## Start developing

Requirements: supported Node.js LTS and npm.

```bash
npm install
npm run dev
```

Check each workspace's scripts if your local environment needs separate web/API startup.

## Single-container deployment

See [README-DEPLOYMENT.md](README-DEPLOYMENT.md) for the current Docker setup and environment configuration.

## IIA architecture and roadmap

Read [IIA-ROADMAP.md](IIA-ROADMAP.md) for the target architecture, public open-source projects to evaluate, security boundaries, implementation phases, and production acceptance criteria.

## Principles

- Keep the web app and API in one repository.
- Use Google Gemini as the planned default model provider; keep API keys server-side.
- Treat public repositories as references/dependencies, not code to copy blindly.
- Do not claim a feature works until it is implemented and tested.
- Keep uploaded documents private by default and persist application data durably before production use.
- Local Docker can be free; model inference, hosted services, and always-on hosting may have quotas or costs.
