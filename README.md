# FlowForge AI

A self-hostable workflow automation workspace for teams that want to connect apps, automate repetitive work, and add AI steps to business processes.

## Project status

The React frontend and Laravel API foundation are implemented. Workflow definitions and execution history are persisted through the API, and the current execution runner uses deterministic simulation adapters for action and AI steps.

- [x] Product scope and repository foundation
- [x] React dashboard and visual workflow builder
- [x] Laravel API foundation for workflow CRUD and execution history
- [x] Deterministic execution runner with per-step logs (simulation adapters)
- [x] Frontend-to-API integration: persistence, workflow status, manual runs, and execution history
- [x] API registration/login, hashed expiring bearer tokens, logout, and per-user workflow ownership
- [x] GitHub Actions build and GitHub Pages frontend deployment
- [ ] Production API hosting, database provisioning, and operational monitoring
- [ ] Background queues, retries, encrypted credentials, and credential-safe integrations
- [ ] Live AI provider and third-party app integration adapters
- [ ] End-to-end testing against a deployed API

## Demo and deployment

- **Frontend demo:** https://asadmmn.github.io/FlowForge-AI/
- **Source repository:** https://github.com/asadmmn/FlowForge-AI

The frontend is built and deployed to GitHub Pages by the workflow in `.github/workflows/pages.yml`. GitHub Pages hosts static frontend assets only; it does not run the Laravel API. Until a production API is deployed and configured, API-dependent actions such as registration, login, workflow persistence, and execution require a separately running API.

For a local full-stack setup, follow the instructions below.

## Stack

- Frontend: React 18, TypeScript, Vite, Bootstrap 5
- Backend: Laravel 13, PHP 8.3+, SQLite by default (MySQL supported)
- AI integrations: provider-agnostic adapter layer (planned)

## Local development

Start the Laravel API first:

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve
```

In a second terminal, start the React app:

```bash
npm install
npm run dev
```

Vite proxies `/api` requests to `http://127.0.0.1:8000` during local development. For a separately hosted API, set `VITE_API_BASE_URL` in the frontend environment to the full API base URL (for example, `https://api.example.com/api`) and configure the Laravel CORS allowed origins for the deployed frontend domain.

## Frontend API configuration

Copy the root `.env.example` to `.env.local` if you need to override the API base URL. The default `/api` works with the local Vite proxy.

## Accounts and API authentication

- Register with `POST /api/auth/register` using `name`, `email`, and a password of at least 10 characters.
- Sign in with `POST /api/auth/login`; both endpoints return a bearer token once.
- Send `Authorization: Bearer <token>` on protected API requests.
- Check the current account with `GET /api/auth/me` and revoke the current token with `POST /api/auth/logout`.
- Tokens are stored as SHA-256 hashes in the database and expire after 30 days. The frontend keeps the session token in browser session storage and clears it on sign-out.
- Workflow and execution endpoints require authentication. Each account can only access its own workflows and their execution records.
- Public registration and login are rate-limited. Use HTTPS in production and configure the frontend origin in `CORS_ALLOWED_ORIGINS`.

## API capabilities

- `GET /api/workflows` — list saved workflows
- `POST /api/workflows` — create a workflow
- `GET /api/workflows/{id}` — retrieve a workflow
- `PUT /api/workflows/{id}` — update workflow name, status, or definition
- `DELETE /api/workflows/{id}` — delete a workflow
- `POST /api/workflows/{id}/execute` — execute an active workflow
- `GET /api/workflows/{id}/executions` — list execution history
- `GET /api/executions/{id}` — retrieve execution details

## Current execution boundary

Workflow definitions and execution records are persisted by Laravel. The dashboard can create, edit, activate/pause, delete, and manually run workflows, then display their stored execution history and step logs. Trigger input is passed through. Action and AI nodes currently use explicit simulation adapters; they do not call external services or AI providers. Production hosting, background queues, retries, encrypted credentials, and live integrations remain future milestones.
