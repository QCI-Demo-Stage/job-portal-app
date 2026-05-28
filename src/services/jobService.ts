import axios, { type AxiosError } from 'axios';
import { jobApiClient } from './jobApi';

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship' | 'temporary';
export type JobStatus = 'draft' | 'published' | 'closed' | 'archived';

/** Employer-managed job posting (create/update/read). */
export interface JobPosting {
  id: string;
  title: string;
  description: string;
  location?: string;
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  status: JobStatus;
  employerId?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface CreateJobPayload {
  title: string;
  description: string;
  location?: string;
  employmentType?: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  status?: JobStatus;
}

export type UpdateJobPayload = Partial<CreateJobPayload>;

export interface ListEmployerJobsParams {
  page?: number;
  pageSize?: number;
  status?: JobStatus;
}

export interface EmployerJobsListResponse {
  jobs: JobPosting[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export class JobServiceError extends Error {
  readonly status?: number;

  readonly details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'JobServiceError';
    this.status = status;
    this.details = details;
  }
}

const AUTH_TOKEN_KEY = 'accessToken';

function getAuthHeaders(): Record<string, string> {
  const token =
    typeof localStorage !== 'undefined' ? localStorage.getItem(AUTH_TOKEN_KEY) : null;
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

function toJobServiceError(error: unknown, fallback: string): JobServiceError {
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
      fallback;
    return new JobServiceError(msg, status, body);
  }
  if (error instanceof Error) {
    return new JobServiceError(error.message);
  }
  return new JobServiceError(fallback);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function snakeToCamel(key: string): string {
  return key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
}

function normalizeJobRecord(raw: Record<string, unknown>): JobPosting {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[snakeToCamel(k)] = v;
  }
  const id = String(out.id ?? raw.id ?? '');
  return {
    id,
    title: String(out.title ?? ''),
    description: String(out.description ?? ''),
    location: out.location != null ? String(out.location) : undefined,
    employmentType: (out.employmentType as EmploymentType) ?? 'full_time',
    salaryMin: out.salaryMin != null ? Number(out.salaryMin) : undefined,
    salaryMax: out.salaryMax != null ? Number(out.salaryMax) : undefined,
    status: (out.status as JobStatus) ?? 'draft',
    employerId: out.employerId != null ? String(out.employerId) : undefined,
    publishedAt: out.publishedAt != null ? String(out.publishedAt) : undefined,
    createdAt: out.createdAt != null ? String(out.createdAt) : undefined,
    updatedAt: out.updatedAt != null ? String(out.updatedAt) : undefined,
    ...out,
  } as JobPosting;
}

function extractJob(payload: unknown): JobPosting {
  const body = asRecord(payload) ?? {};
  const nested = asRecord(body.job) ?? asRecord(body.data);
  const record = nested ?? body;
  return normalizeJobRecord(record);
}

function extractJobsList(payload: unknown, params: ListEmployerJobsParams): EmployerJobsListResponse {
  const body = asRecord(payload) ?? {};
  const jobsRaw =
    (Array.isArray(body.jobs) && body.jobs) ||
    (Array.isArray(body.data) && body.data) ||
    (Array.isArray(body.items) && body.items) ||
    [];
  const jobs = (jobsRaw as Record<string, unknown>[]).map(normalizeJobRecord);
  const meta = asRecord(body.pagination) ?? asRecord(body.meta) ?? body;
  const page = Math.max(1, Number(meta.page ?? params.page ?? 1) || 1);
  const pageSize = Math.max(1, Number(meta.pageSize ?? meta.limit ?? params.pageSize ?? 10) || 10);
  const total = Math.max(jobs.length, Number(meta.total ?? meta.totalCount ?? jobs.length) || 0);
  const totalPages = Math.max(1, Number(meta.totalPages) || Math.ceil(total / pageSize) || 1);
  return { jobs, pagination: { page, pageSize, total, totalPages } };
}

function toApiBody(payload: CreateJobPayload | UpdateJobPayload): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (payload.title !== undefined) body.title = payload.title;
  if (payload.description !== undefined) body.description = payload.description;
  if (payload.location !== undefined) body.location = payload.location;
  if (payload.employmentType !== undefined) body.employment_type = payload.employmentType;
  if (payload.salaryMin !== undefined) body.salary_min = payload.salaryMin;
  if (payload.salaryMax !== undefined) body.salary_max = payload.salaryMax;
  if (payload.status !== undefined) body.status = payload.status;
  return body;
}

async function authedRequest<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    throw toJobServiceError(err, 'Job request failed.');
  }
}

/** Lists jobs owned by the authenticated employer (`GET /jobs/mine` or `GET /jobs?mine=true`). */
export async function listEmployerJobs(
  params: ListEmployerJobsParams = {}
): Promise<EmployerJobsListResponse> {
  return authedRequest(async () => {
    const query: Record<string, string | number> = {
      mine: 'true',
      page: Math.max(1, params.page ?? 1),
      pageSize: Math.max(1, params.pageSize ?? 10),
    };
    if (params.status) {
      query.status = params.status;
    }
    const { data } = await jobApiClient.get<unknown>('/jobs', {
      params: query,
      headers: getAuthHeaders(),
    });
    return extractJobsList(data, params);
  });
}

/** Fetches a single job by id (`GET /jobs/:id`). */
export async function getJob(id: string): Promise<JobPosting> {
  return authedRequest(async () => {
    const { data } = await jobApiClient.get<unknown>(`/jobs/${encodeURIComponent(id)}`, {
      headers: getAuthHeaders(),
    });
    return extractJob(data);
  });
}

/** Creates a new job posting (`POST /jobs`). */
export async function createJob(payload: CreateJobPayload): Promise<JobPosting> {
  return authedRequest(async () => {
    const { data } = await jobApiClient.post<unknown>('/jobs', toApiBody(payload), {
      headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    });
    return extractJob(data);
  });
}

/** Updates an existing job posting (`PATCH /jobs/:id`). */
export async function updateJob(id: string, payload: UpdateJobPayload): Promise<JobPosting> {
  return authedRequest(async () => {
    const { data } = await jobApiClient.patch<unknown>(
      `/jobs/${encodeURIComponent(id)}`,
      toApiBody(payload),
      { headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' } }
    );
    return extractJob(data);
  });
}

/** Deletes a job posting (`DELETE /jobs/:id`). */
export async function deleteJob(id: string): Promise<void> {
  return authedRequest(async () => {
    await jobApiClient.delete(`/jobs/${encodeURIComponent(id)}`, {
      headers: getAuthHeaders(),
    });
  });
}
