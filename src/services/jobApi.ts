import axios, { type AxiosError } from 'axios';

/** Single job record; extra fields pass through from the API. */
export interface Job {
  id: string;
  title: string;
  company?: string;
  location?: string;
  employmentType?: string;
  remote?: boolean;
  postedAt?: string;
  salaryMin?: number;
  salaryMax?: number;
  [key: string]: unknown;
}

export interface JobsPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Query params sent to `GET /jobs` (server-side pagination, search, filters). */
export interface FetchJobsParams {
  page?: number;
  /** Preferred page size name; also sent as `limit` for backends that expect it. */
  pageSize?: number;
  limit?: number;
  /** Keyword search (sent as `search`). */
  search?: string;
  location?: string;
  employmentType?: string;
  remote?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FetchJobsResponse {
  jobs: Job[];
  pagination: JobsPagination;
}

export class JobApiError extends Error {
  readonly status?: number;

  readonly details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'JobApiError';
    this.status = status;
    this.details = details;
  }
}

const defaultBaseUrl =
  typeof import.meta.env.VITE_API_BASE_URL === 'string' && import.meta.env.VITE_API_BASE_URL.length > 0
    ? import.meta.env.VITE_API_BASE_URL
    : '';

export const jobApiClient = axios.create({
  baseURL: defaultBaseUrl,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

function toJobApiError(error: unknown): JobApiError {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<{ message?: string; error?: string }>;
    const status = ax.response?.status;
    const body = ax.response?.data;
    const msg =
      (typeof body === 'object' && body && 'message' in body && typeof body.message === 'string'
        ? body.message
        : null) ??
      (typeof body === 'object' && body && 'error' in body && typeof body.error === 'string'
        ? body.error
        : null) ??
      ax.message ??
      'Request failed';
    return new JobApiError(msg, status, body);
  }
  if (error instanceof Error) {
    return new JobApiError(error.message);
  }
  return new JobApiError('Unexpected error while loading jobs.');
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function pickNumber(...candidates: unknown[]): number {
  for (const c of candidates) {
    const n = typeof c === 'string' || typeof c === 'number' ? Number(c) : NaN;
    if (!Number.isNaN(n) && n >= 0) {
      return n;
    }
  }
  return 0;
}

function extractJobsArray(body: Record<string, unknown>): Job[] {
  const keys = ['jobs', 'data', 'items', 'results', 'records'] as const;
  for (const key of keys) {
    const v = body[key];
    if (Array.isArray(v)) {
      return v as Job[];
    }
  }
  const nested = asRecord(body.data);
  if (nested) {
    for (const key of keys) {
      const v = nested[key];
      if (Array.isArray(v)) {
        return v as Job[];
      }
    }
  }
  return [];
}

function extractPagination(body: Record<string, unknown>, jobs: Job[], params: FetchJobsParams): JobsPagination {
  const meta =
    asRecord(body.meta) ??
    asRecord(body.pagination) ??
    asRecord(body.pageInfo) ??
    asRecord(body.data) ??
    body;

  const page = Math.max(1, pickNumber(meta.page, body.page, params.page, 1) || 1);
  const pageSize = Math.max(
    1,
    pickNumber(
      meta.pageSize,
      meta.limit,
      meta.perPage,
      meta.size,
      body.limit,
      params.pageSize,
      params.limit,
      jobs.length || 10
    ) || 10
  );
  const total = Math.max(jobs.length, pickNumber(meta.total, meta.totalCount, body.total, jobs.length));
  const totalPagesRaw = pickNumber(meta.totalPages, meta.pages);
  const totalPages =
    totalPagesRaw > 0 ? Math.max(1, totalPagesRaw) : Math.max(1, Math.ceil(total / pageSize));

  return { page, pageSize, total, totalPages };
}

/** Normalizes common REST envelope shapes to `{ jobs, pagination }`. */
export function normalizeJobsResponse(payload: unknown, requestParams: FetchJobsParams = {}): FetchJobsResponse {
  const body = asRecord(payload) ?? {};
  const jobs = extractJobsArray(body);
  const pagination = extractPagination(body, jobs, requestParams);
  return { jobs, pagination };
}

function buildQueryParams(params: FetchJobsParams): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  const page = Math.max(1, Number(params.page) > 0 ? Number(params.page) : 1);
  const pageSize = Math.max(1, Number(params.pageSize ?? params.limit) > 0 ? Number(params.pageSize ?? params.limit) : 10);

  out.page = page;
  out.limit = params.limit ?? pageSize;
  out.pageSize = pageSize;

  if (params.search !== undefined && params.search.trim() !== '') {
    out.search = params.search.trim();
  }
  if (params.location !== undefined && params.location.trim() !== '') {
    out.location = params.location.trim();
  }
  if (params.employmentType !== undefined && params.employmentType.trim() !== '') {
    out.employmentType = params.employmentType.trim();
  }
  if (params.remote === true) {
    out.remote = true;
  }
  if (params.sortBy) {
    out.sortBy = params.sortBy;
  }
  if (params.sortOrder) {
    out.sortOrder = params.sortOrder;
  }

  return out;
}

/**
 * Fetches a page of jobs from `GET /jobs` with server-side pagination, search, and filters.
 */
export async function fetchJobs(params: FetchJobsParams = {}): Promise<FetchJobsResponse> {
  const query = buildQueryParams(params);
  try {
    const { data } = await jobApiClient.get<unknown>('/jobs', { params: query });
    return normalizeJobsResponse(data, { ...params, page: Number(query.page), pageSize: Number(query.pageSize) });
  } catch (err) {
    throw toJobApiError(err);
  }
}

/**
 * Keyword search over jobs; uses page 1 by default when `page` is omitted.
 */
export async function searchJobs(search: string, params: Omit<FetchJobsParams, 'search'> = {}): Promise<FetchJobsResponse> {
  return fetchJobs({
    ...params,
    search,
    page: params.page ?? 1,
  });
}
