# Job Portal (MVP)

This repository hosts the **Job Portal** initiative assets. The interactive UI lives under `frontend/`.

## Job listings (search and filters)

The React app includes a **Job listings** screen with:

- **Lodash `debounce`** on the keyword field so `q` is only sent after typing pauses (default 350 ms).
- **Filter dropdowns** for employment type, work arrangement, department, and sort order.
- **`jobListingsToSearchParams` / `jobListingsQueryString`** mapping UI selections to `GET /api/jobs` query parameters (`page`, `limit`, `q`, `employmentType`, `workArrangement`, `department`, `sortBy`).

### Run locally

```bash
cd frontend
npm install
npm run dev
```

Optional: copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` if the API is not same-origin.

In development, `vite.config.ts` proxies `/api` to `http://localhost:3000` so `GET /api/jobs` can be implemented by your Express (or other) server.

### Quality checks

```bash
cd frontend
npm run lint
npm run build
```
