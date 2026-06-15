# Job Portal (MVP)

Node.js/Express REST API and React frontend for the Job Portal MVP: role-based authentication, employer job CRUD, candidate applications, and searchable job listings.

## Stack

- **Backend:** Express 4, PostgreSQL (Knex migrations), JWT authentication
- **Frontend:** React 19, Vite, TypeScript
- **Testing:** Jest + Supertest (API), ESLint + TypeScript (frontend)

## Backend setup

```bash
cp .env.example .env
npm install
npm run migrate   # requires PostgreSQL
npm run dev
```

| Script            | Description                          |
|-------------------|--------------------------------------|
| `npm start`       | Run API server                       |
| `npm run dev`     | Run with file watch                  |
| `npm test`        | Run unit tests (in-memory SQLite DB) |
| `npm run migrate` | Apply PostgreSQL migrations          |

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Optional: copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` if the API is not same-origin.

In development, `vite.config.ts` proxies `/api` to `http://localhost:3000`.

| Script              | Description                    |
|---------------------|--------------------------------|
| `npm run build`     | Production build               |
| `npm run analyze`   | Build + bundle size report     |
| `npm run lint`      | ESLint                         |

## API overview

| Area         | Endpoints |
|--------------|-----------|
| Auth         | `POST /auth/register`, `POST /auth/login` |
| Jobs         | `GET/POST /jobs`, `GET/PUT/DELETE /jobs/:id` (also under `/api/jobs`) |
| Applications | `POST /applications`, `GET /applications/:id`, `PATCH /applications/:id/status` |

## Performance

- Gzip compression enabled on all API responses
- Database indexes on job search/filter columns (`status`, `created_at`, `location`, `employment_type`, `title`)
- Paginated `GET /jobs` with `Cache-Control` headers for published listings
- Frontend bundle analyzed via `rollup-plugin-visualizer` (`npm run analyze`)
