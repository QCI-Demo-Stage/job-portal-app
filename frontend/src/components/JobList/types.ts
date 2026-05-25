export type Job = {
  id: string
  title: string
  companyName: string
  location?: string | null
  employmentType?: string | null
  postedAt?: string | null
  summary?: string | null
}

export type FetchJobsParams = {
  /** 1-based page index for typical REST query parameters */
  page: number
  pageSize: number
  signal: AbortSignal
}

export type PaginatedJobsResponse = {
  jobs: Job[]
  totalCount: number
}
