import { jobListingsToSearchParams, type JobListingsQuery } from './jobListingsQuery'

export type JobListing = {
  id: string
  title: string
  company: string
  location?: string
  employmentType?: string
  workArrangement?: string
  department?: string
  postedAt?: string
}

export type JobListingsApiResponse = {
  data: JobListing[]
  total: number
  page: number
  pageSize: number
}

function getApiBase(): string {
  const raw = import.meta.env.VITE_API_BASE_URL
  if (typeof raw === 'string' && raw.length > 0) {
    return raw.replace(/\/$/, '')
  }
  return ''
}

/**
 * GET jobs with pagination, search, and filters encoded as query parameters.
 */
export async function fetchJobListings(
  query: JobListingsQuery,
  signal?: AbortSignal,
): Promise<JobListingsApiResponse> {
  const base = getApiBase()
  const path = `${base}/api/jobs`
  const qs = jobListingsToSearchParams(query).toString()
  const url = qs ? `${path}?${qs}` : path

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed (${res.status})`)
  }

  const body: unknown = await res.json()

  if (!body || typeof body !== 'object') {
    throw new Error('Invalid response')
  }

  const o = body as Record<string, unknown>
  const data = Array.isArray(o.data) ? (o.data as JobListing[]) : []
  const total = typeof o.total === 'number' ? o.total : data.length
  const page = typeof o.page === 'number' ? o.page : query.page
  const pageSize = typeof o.pageSize === 'number' ? o.pageSize : query.pageSize

  return { data, total, page, pageSize }
}
