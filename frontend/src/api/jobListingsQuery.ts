/**
 * Maps UI state for the job listings page to URL query parameters
 * consumed by the paginated jobs API.
 */

export type EmploymentTypeFilter = '' | 'full_time' | 'part_time' | 'contract'
export type WorkArrangementFilter = '' | 'remote' | 'hybrid' | 'onsite'
export type SortBy = 'posted_at' | 'relevance' | 'salary_desc'

export type JobListingsQuery = {
  page: number
  pageSize: number
  /** Keyword search (debounced in the UI before applying). */
  q: string
  employmentType: EmploymentTypeFilter
  workArrangement: WorkArrangementFilter
  department: string
  sortBy: SortBy
}

const DEPARTMENT_OPTIONS = [
  '',
  'engineering',
  'design',
  'product',
  'marketing',
  'sales',
  'operations',
  'hr',
] as const

export type DepartmentOption = (typeof DEPARTMENT_OPTIONS)[number]

export function isDepartmentOption(value: string): value is DepartmentOption {
  return (DEPARTMENT_OPTIONS as readonly string[]).includes(value)
}

/**
 * Builds `URLSearchParams` for `GET /jobs` (or `/api/jobs`).
 * Empty optional filters are omitted so the query string stays minimal.
 */
export function jobListingsToSearchParams(query: JobListingsQuery): URLSearchParams {
  const params = new URLSearchParams()
  params.set('page', String(Math.max(1, query.page)))
  params.set('limit', String(Math.min(100, Math.max(1, query.pageSize))))

  const trimmedQ = query.q.trim()
  if (trimmedQ) {
    params.set('q', trimmedQ)
  }

  if (query.employmentType) {
    params.set('employmentType', query.employmentType)
  }

  if (query.workArrangement) {
    params.set('workArrangement', query.workArrangement)
  }

  if (query.department && isDepartmentOption(query.department) && query.department !== '') {
    params.set('department', query.department)
  }

  if (query.sortBy && query.sortBy !== 'posted_at') {
    params.set('sortBy', query.sortBy)
  }

  return params
}

export function jobListingsQueryString(query: JobListingsQuery): string {
  return jobListingsToSearchParams(query).toString()
}
