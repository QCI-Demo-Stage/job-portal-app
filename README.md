# Job Portal API

REST API for the Job Portal MVP (authentication, job listings, applications) with **Postman/Newman** contract tests in CI.

## API endpoints

| Feature | Method | Path | Description |
|---------|--------|------|-------------|
| Health | `GET` | `/health` | Liveness probe |
| Authentication | `POST` | `/auth/register` | Register candidate or employer |
| Authentication | `POST` | `/auth/login` | Issue JWT access/refresh tokens |
| Jobs | `GET` | `/jobs` | List published jobs (search, filters, pagination) |
| Applications | `POST` | `/applications` | Submit a job application |

OpenAPI documentation for the application workflow contract lives in [`docs/openapi/application-workflow.yaml`](docs/openapi/application-workflow.yaml).

## Local development

```bash
cp .env.example .env
npm install
npm run db:setup   # migrate + seed
npm start
```

## Postman & Newman

- Collection: [`postman/Job-Portal-API.postman_collection.json`](postman/Job-Portal-API.postman_collection.json) — requests grouped by **Health**, **Authentication**, **Jobs**, and **Applications**, with test scripts for HTTP status codes and JSON response schemas.
- CI environment: [`postman/environments/ci.postman_environment.json`](postman/environments/ci.postman_environment.json)
- JSON Schema references: [`postman/schemas/`](postman/schemas/)

Run contract tests locally (API must be running on port 3000):

```bash
export DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/job_portal
export JWT_SECRET=change-me-to-a-secret-at-least-32-characters-long
npm run db:setup && npm start &
npm run test:api
```

GitHub Actions runs the same Newman suite in the `newman-api` job (PostgreSQL service + migrations + seeds).
