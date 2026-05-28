import { useCallback, useEffect, useState } from 'react';
import {
  fetchJobs,
  searchJobs,
  JobApiError,
  type FetchJobsParams,
  type FetchJobsResponse,
  type Job,
} from '../services/jobApi';
import styles from './JobList.module.css';

const SEARCH_DEBOUNCE_MS = 300;

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function jobKey(job: Job, index: number): string {
  if (typeof job.id === 'string' && job.id.length > 0) {
    return job.id;
  }
  return `job-${index}`;
}

function formatMeta(job: Job): string {
  const parts = [job.company, job.location, job.employmentType].filter(Boolean) as string[];
  return parts.join(' · ');
}

export function JobList() {
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const [locationFilter, setLocationFilter] = useState('');
  const debouncedLocation = useDebouncedValue(locationFilter, SEARCH_DEBOUNCE_MS);

  const [employmentType, setEmploymentType] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FetchJobsResponse | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const trimmedSearch = debouncedSearch.trim();
      const filterParams: Omit<FetchJobsParams, 'search'> = {
        page,
        pageSize,
        location: debouncedLocation.trim() || undefined,
        employmentType: employmentType.trim() || undefined,
        remote: remoteOnly || undefined,
      };

      const data =
        trimmedSearch.length > 0
          ? await searchJobs(trimmedSearch, filterParams)
          : await fetchJobs(filterParams);
      setResult(data);
    } catch (e) {
      const message = e instanceof JobApiError ? e.message : 'Unable to load jobs.';
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, pageSize, debouncedLocation, employmentType, remoteOnly]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedLocation, employmentType, remoteOnly]);

  const pagination = result?.pagination;
  const jobs = result?.jobs ?? [];

  const onRetry = () => {
    void load();
  };

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => (pagination ? Math.min(pagination.totalPages, p + 1) : p + 1));

  return (
    <section aria-labelledby="job-list-heading">
      <h2 id="job-list-heading" className="visually-hidden">
        Job listings
      </h2>

      <div className={styles.toolbar}>
        <div className={styles.field}>
          <label htmlFor="job-search">Search</label>
          <input
            id="job-search"
            name="search"
            type="search"
            placeholder="Title, company, keywords…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            autoComplete="off"
            aria-describedby="job-search-hint"
          />
          <span id="job-search-hint" className={styles.muted}>
            Results update after you pause typing.
          </span>
        </div>

        <div className={styles.field}>
          <label htmlFor="job-location">Location</label>
          <input
            id="job-location"
            name="location"
            type="text"
            placeholder="City or region"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="job-type">Employment type</label>
          <select
            id="job-type"
            name="employmentType"
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
          >
            <option value="">Any</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="job-remote">Remote</label>
          <select
            id="job-remote"
            name="remote"
            value={remoteOnly ? 'yes' : 'any'}
            onChange={(e) => setRemoteOnly(e.target.value === 'yes')}
          >
            <option value="any">Any</option>
            <option value="yes">Remote only</option>
          </select>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.buttonPrimary} onClick={() => void load()} disabled={loading}>
            Refresh
          </button>
        </div>
      </div>

      <div className={styles.status} role="status" aria-live="polite" aria-busy={loading}>
        {loading ? 'Loading jobs…' : error ? null : pagination ? `Showing ${jobs.length} of ${pagination.total} jobs.` : null}
      </div>

      {error ? (
        <div className={styles.error} role="alert">
          <p style={{ margin: '0 0 0.5rem' }}>{error}</p>
          <button type="button" className={styles.button} onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : null}

      {!loading && !error && jobs.length === 0 ? (
        <p className={styles.muted}>No jobs match your criteria.</p>
      ) : null}

      <ul className={styles.list}>
        {jobs.map((job, index) => (
          <li key={jobKey(job, index)} className={styles.card}>
            <article>
              <h2>{typeof job.title === 'string' ? job.title : 'Untitled role'}</h2>
              {formatMeta(job) ? <p className={styles.meta}>{formatMeta(job)}</p> : null}
            </article>
          </li>
        ))}
      </ul>

      {pagination && pagination.totalPages > 1 ? (
        <nav className={styles.pagination} aria-label="Pagination">
          <button type="button" className={styles.button} onClick={goPrev} disabled={loading || page <= 1}>
            Previous
          </button>
          <span className={styles.muted}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            className={styles.button}
            onClick={goNext}
            disabled={loading || page >= pagination.totalPages}
          >
            Next
          </button>
        </nav>
      ) : null}

      <style>{`
        .visually-hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </section>
  );
}
