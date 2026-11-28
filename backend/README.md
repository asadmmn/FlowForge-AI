# FlowForge AI API

Laravel 11 API foundation for workflow persistence and execution records.

## Requirements

- PHP 8.2+
- Composer
- SQLite (default) or a configured Laravel-supported database

## Setup

```bash
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve
```

The API is available under `/api`.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/workflows` | List workflows |
| POST | `/api/workflows` | Create workflow |
| GET | `/api/workflows/{id}` | Read workflow |
| PUT/PATCH | `/api/workflows/{id}` | Update workflow |
| DELETE | `/api/workflows/{id}` | Delete workflow |
| POST | `/api/workflows/{id}/execute` | Execute an active workflow |
| GET | `/api/workflows/{id}/executions` | List workflow runs |
| GET | `/api/executions/{id}` | Read a run and its logs |

A workflow definition contains a `steps` array and optional `edges`. Each step requires an `id`, `type` (`trigger`, `action`, or `ai`), and `name`.

## Execution scope

This first backend milestone persists workflows and execution records and runs a deterministic local execution pass. Trigger input is accepted; action and AI steps explicitly return **simulated** results. No external service is called, and no credentials are stored. Real queues, retries, authentication, credential vaulting, and provider integrations are follow-up milestones.

## Tests

```bash
vendor/bin/phpunit
```
