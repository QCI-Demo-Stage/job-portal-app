# Job Portal API

Node.js/Express REST API for the Job Portal MVP: role-based authentication, employer job CRUD, and candidate application workflow.

## Stack

- Express 4
- PostgreSQL (Knex migrations)
- JWT authentication
- Jest + Supertest for API unit tests

## Setup

```bash
cp .env.example .env
npm install
npm run migrate   # requires PostgreSQL
npm run dev
```

## Scripts

| Script        | Description                          |
|---------------|--------------------------------------|
| `npm start`   | Run API server                       |
| `npm run dev` | Run with file watch                  |
| `npm test`    | Run unit tests (in-memory SQLite DB) |
| `npm run migrate` | Apply PostgreSQL migrations    |

## API overview

| Area            | Endpoints |
|-----------------|-----------|
| Auth            | `POST /auth/register`, `POST /auth/login` |
| Jobs            | `GET/POST /jobs`, `GET/PUT/DELETE /jobs/:id` |
| Applications    | `POST /applications`, `GET /applications/:id`, `PATCH /applications/:id/status` |

## Testing

Unit tests use **Supertest** against the Express app and an isolated **SQLite in-memory test database** (see `tests/helpers/schema.js`). Set `NODE_ENV=test` automatically via the `npm test` script.

```bash
npm test
```

Coverage reports are written to `coverage/`.
