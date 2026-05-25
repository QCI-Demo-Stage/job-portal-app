# Job Portal App

Lightweight job portal MVP (employer and candidate flows, listings, applications).

## Frontend

The React client lives in `frontend/` (Vite, TypeScript, Material UI).

```bash
cd frontend
npm install
npm run dev
```

Production build:

```bash
cd frontend
npm run build
```

### Job list

`JobList` (`frontend/src/components/JobList`) renders responsive job cards and `TablePagination`. It loads data in a `useEffect` whenever the page or page size changes; pass a `fetchJobs` function that calls your paginated API and respects `AbortSignal` for cancellation.
