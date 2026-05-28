import { debounce } from 'lodash'
import { useEffect, useMemo, useRef, useState } from 'react'
import { fetchJobListings, type JobListing } from '../api/fetchJobListings'
import {
  jobListingsQueryString,
  type EmploymentTypeFilter,
  type JobListingsQuery,
  type SortBy,
  type WorkArrangementFilter,
} from '../api/jobListingsQuery'
import './JobListings.css'

const SEARCH_DEBOUNCE_MS = 350
const DEFAULT_PAGE_SIZE = 10

type FetchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; jobs: JobListing[]; total: number; page: number; pageSize: number }
  | { status: 'error'; message: string }

export function JobListings() {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')

  const [page, setPage] = useState(1)
  const [pageSize] = useState(DEFAULT_PAGE_SIZE)

  const [employmentType, setEmploymentType] = useState<EmploymentTypeFilter>('')
  const [workArrangement, setWorkArrangement] = useState<WorkArrangementFilter>('')
  const [department, setDepartment] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('posted_at')

  const [fetchState, setFetchState] = useState<FetchState>({ status: 'idle' })

  const debouncedCommitSearchRef = useRef<ReturnType<typeof debounce> | null>(null)
  const lastCommittedSearchRef = useRef<string | null>(null)

  const query: JobListingsQuery = useMemo(
    () => ({
      page,
      pageSize,
      q: debouncedQ,
      employmentType,
      workArrangement,
      department,
      sortBy,
    }),
    [page, pageSize, debouncedQ, employmentType, workArrangement, department, sortBy],
  )

  useEffect(() => {
    debouncedCommitSearchRef.current = debounce((value: string) => {
      const prev = lastCommittedSearchRef.current
      lastCommittedSearchRef.current = value
      setDebouncedQ(value)
      if (prev !== null && prev !== value) {
        setPage(1)
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      debouncedCommitSearchRef.current?.cancel()
      debouncedCommitSearchRef.current = null
    }
  }, [])

  useEffect(() => {
    debouncedCommitSearchRef.current?.(searchInput)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()

    // Synchronize list UI with server results for the current query string.
    /* eslint-disable react-hooks/set-state-in-effect -- fetch lifecycle tied to query */
    setFetchState({ status: 'loading' })
    /* eslint-enable react-hooks/set-state-in-effect */

    fetchJobListings(query, controller.signal)
      .then((result) => {
        setFetchState({
          status: 'ok',
          jobs: result.data,
          total: result.total,
          page: result.page,
          pageSize: result.pageSize,
        })
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'AbortError') {
          return
        }
        const message = e instanceof Error ? e.message : 'Something went wrong'
        setFetchState({ status: 'error', message })
      })

    return () => controller.abort()
  }, [query])

  const totalPages =
    fetchState.status === 'ok'
      ? Math.max(1, Math.ceil(fetchState.total / fetchState.pageSize))
      : 1

  const resetFilters = () => {
    debouncedCommitSearchRef.current?.cancel()
    lastCommittedSearchRef.current = null
    setSearchInput('')
    setDebouncedQ('')
    setEmploymentType('')
    setWorkArrangement('')
    setDepartment('')
    setSortBy('posted_at')
    setPage(1)
  }

  const isLoading = fetchState.status === 'loading'
  const hasError = fetchState.status === 'error'

  return (
    <section className="job-listings" aria-labelledby="job-listings-heading">
      <h1 id="job-listings-heading">Job openings</h1>

      <div className="job-listings__toolbar" role="search" aria-label="Job search and filters">
        <div className="job-listings__field job-listings__field--grow">
          <label htmlFor="job-search">Search</label>
          <input
            id="job-search"
            type="search"
            name="q"
            placeholder="Title, skills, or company"
            autoComplete="off"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-describedby="job-search-hint"
          />
          <span id="job-search-hint" className="job-listings__meta">
            Search updates after you pause typing ({SEARCH_DEBOUNCE_MS} ms debounce).
          </span>
        </div>

        <div className="job-listings__field">
          <label htmlFor="filter-employment">Employment type</label>
          <select
            id="filter-employment"
            name="employmentType"
            value={employmentType}
            onChange={(e) => {
              setEmploymentType(e.target.value as EmploymentTypeFilter)
              setPage(1)
            }}
          >
            <option value="">All types</option>
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
          </select>
        </div>

        <div className="job-listings__field">
          <label htmlFor="filter-work">Work arrangement</label>
          <select
            id="filter-work"
            name="workArrangement"
            value={workArrangement}
            onChange={(e) => {
              setWorkArrangement(e.target.value as WorkArrangementFilter)
              setPage(1)
            }}
          >
            <option value="">Any</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </div>

        <div className="job-listings__field">
          <label htmlFor="filter-department">Department</label>
          <select
            id="filter-department"
            name="department"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value)
              setPage(1)
            }}
          >
            <option value="">All departments</option>
            <option value="engineering">Engineering</option>
            <option value="design">Design</option>
            <option value="product">Product</option>
            <option value="marketing">Marketing</option>
            <option value="sales">Sales</option>
            <option value="operations">Operations</option>
            <option value="hr">HR</option>
          </select>
        </div>

        <div className="job-listings__field">
          <label htmlFor="filter-sort">Sort by</label>
          <select
            id="filter-sort"
            name="sortBy"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortBy)
              setPage(1)
            }}
          >
            <option value="posted_at">Newest</option>
            <option value="relevance">Relevance</option>
            <option value="salary_desc">Salary (high to low)</option>
          </select>
        </div>

        <div className="job-listings__field">
          <span className="visually-hidden" id="filter-reset-label">
            Reset filters
          </span>
          <button
            type="button"
            onClick={resetFilters}
            aria-labelledby="filter-reset-label"
            aria-label="Clear all search and filter fields"
          >
            Clear all
          </button>
        </div>
      </div>

      <p className="job-listings__meta" aria-live="polite">
        Query string:{' '}
        <span className="job-listings__query">{jobListingsQueryString(query) || '(no filters)'}</span>
      </p>

      {hasError && (
        <p className="job-listings__meta" role="status" aria-live="polite">
          Listings could not be loaded. See the error banner at the top of the page for details.
        </p>
      )}

      {isLoading && (
        <p className="job-listings__meta" aria-live="polite" aria-busy="true">
          Loading listings…
        </p>
      )}

      {fetchState.status === 'ok' && (
        <>
          <p className="job-listings__meta" aria-live="polite">
            Showing {fetchState.jobs.length} of {fetchState.total} roles (page {fetchState.page} of{' '}
            {totalPages}).
          </p>
          <ul
            className="job-listings__list"
            aria-label="Job openings"
            aria-busy={isLoading}
          >
            {fetchState.jobs.map((job) => (
              <li key={job.id}>
                <article
                  className="job-listings__card"
                  aria-labelledby={`job-title-${job.id}`}
                >
                  <h2 id={`job-title-${job.id}`}>{job.title}</h2>
                  <p>
                    {job.company}
                    {job.location ? ` · ${job.location}` : ''}
                  </p>
                  {(job.employmentType || job.workArrangement || job.department) && (
                    <p>
                      {[job.employmentType, job.workArrangement, job.department]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ul>
          {fetchState.jobs.length === 0 && (
            <p className="job-listings__meta">No jobs match these filters.</p>
          )}
        </>
      )}

      {fetchState.status === 'ok' && totalPages > 1 && (
        <nav className="job-listings__pagination" aria-label="Job listings pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Go to previous page"
          >
            Previous
          </button>
          <span aria-current="page">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Go to next page"
          >
            Next
          </button>
        </nav>
      )}
    </section>
  )
}
