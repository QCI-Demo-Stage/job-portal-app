# Job Portal App

## Resume upload (frontend)

Drag-and-drop PDF resume upload using `react-dropzone`, multipart upload via Axios (`onUploadProgress`), and a linear progress bar.

### Run locally

```bash
# API (file storage)
cd server && npm install && npm run dev

# UI (separate terminal)
cd frontend && npm install && npm run dev
```

Set `VITE_API_BASE_URL=/api/v1` (default in `.env.example`). Vite proxies `/api` to `http://localhost:3001`.

**Endpoint:** `POST /api/v1/candidates/:candidateId/resume` — multipart field `resume` (PDF, max 5 MB).
