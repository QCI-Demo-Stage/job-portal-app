# Job Portal App (front-end)

React + Vite client for the Job Portal MVP. This branch adds an Axios-based jobs service and a `JobList` view wired to `GET /jobs` with pagination, keyword search, and filters.

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to your API origin (no trailing slash), for example `https://api.example.com`. For local development against an API on port 3000, the Vite dev server proxies `/api` to `http://localhost:3000` (override with `VITE_DEV_PROXY_TARGET`), so you can use `VITE_API_BASE_URL=/api` and run `npm run dev`.

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — typecheck and production build
- `npm run preview` — preview the production build

## Jobs API

`src/services/jobApi.ts` exposes `fetchJobs` and `searchJobs`, which call `/jobs` with query parameters such as `page`, `pageSize` / `limit`, `search`, `location`, `employmentType`, and `remote`. Responses are normalized whether the server returns `{ jobs, pagination }`, `{ data, meta }`, or similar shapes.

The `JobList` component (`src/components/JobList.tsx`) manages loading and error state, debounced search (300 ms), filter controls, and pagination.

## Profile skills

`src/services/profileApi.ts` loads and saves skill tags via `GET` and `PUT` `/profile/skills`. The `SkillTagSelect` component (`src/components/SkillTagSelect/SkillTagSelect.tsx`) uses **react-select** `CreatableSelect` in multi-select mode so candidates can add, remove, and create tags; each change persists immediately to the API.

The **Candidate profile** view (`src/pages/CandidateProfile.tsx`) hosts the skill-tag editor and is available from the app navigation.
