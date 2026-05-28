# Job Portal App (front-end)

React + Vite client for the Job Portal MVP: public job listings, employer dashboard with job posting CRUD, and toast feedback on API actions.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to your API origin (no trailing slash), for example `https://api.example.com`. For local development against an API on port 3000, the Vite dev server proxies `/api` to `http://localhost:3000` (override with `VITE_DEV_PROXY_TARGET`), so you can use `VITE_API_BASE_URL=/api` and run `npm run dev`.

After login, store `accessToken` and `userRole` (`employer`, `candidate`, or `admin`) in `localStorage` so authenticated job CRUD requests include a Bearer token. The employer dashboard is hidden from non-employer roles.

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — typecheck and production build
- `npm run preview` — preview the production build

## Jobs API

`src/services/jobApi.ts` exposes `fetchJobs` and `searchJobs` for public listings (`GET /jobs`).

`src/services/jobService.ts` exposes employer CRUD:

| Function | Method | Endpoint |
|----------|--------|----------|
| `listEmployerJobs` | GET | `/jobs?mine=true` |
| `getJob` | GET | `/jobs/:id` |
| `createJob` | POST | `/jobs` |
| `updateJob` | PATCH | `/jobs/:id` |
| `deleteJob` | DELETE | `/jobs/:id` |

The `EmployerDashboard` component wires these calls to create, edit, and delete flows. Success and error outcomes surface via `react-hot-toast` (`src/utils/toast.ts`).
