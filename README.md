# FlowForge AI

A self-hostable workflow automation workspace for teams that want to connect apps, automate repetitive work, and add AI steps to business processes.

## Product milestones

- [x] Product scope and repository foundation
- [x] React dashboard and visual workflow builder
- [x] Laravel API foundation for workflow CRUD and execution history
- [x] Deterministic execution runner with per-step logs (simulation adapters)
- [ ] Frontend-to-API integration
- [ ] Authentication, queues, retries, and credential-safe integrations
- [ ] Live AI provider and app integration adapters
- [ ] Production deployment and operational monitoring

## Stack

- Frontend: React 18, TypeScript, Vite, Bootstrap 5
- Backend: Laravel 11, PHP 8.2+, SQLite by default (MySQL supported)
- AI integrations: provider-agnostic adapter layer (planned)

## Run the frontend

```bash
npm install
npm run dev
```

## Run the API

See [backend/README.md](backend/README.md) for Laravel setup, database migrations, API endpoints, and tests.

## Build the frontend

```bash
npm run build
```

## Current execution boundary

The API can persist workflow definitions, execute active workflows, and store execution results and step logs. Trigger input is passed through. Action and AI nodes currently use explicit simulation adapters; they do not call external services or AI providers. The React builder is not yet connected to the API. Authentication, background queues, retries, encrypted credentials, and live integrations remain future milestones.
