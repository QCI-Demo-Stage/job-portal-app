import { useEffect, useState, type ChangeEvent } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Skeleton from '@mui/material/Skeleton'
import TablePagination from '@mui/material/TablePagination'
import Typography from '@mui/material/Typography'
import type { FetchJobsParams, Job, PaginatedJobsResponse } from './types'

export type JobListProps = {
  /** Loads one page of jobs; must respect `signal` for cancellation */
  fetchJobs: (params: FetchJobsParams) => Promise<PaginatedJobsResponse>
  /** Optional heading for the list region */
  title?: string
  initialRowsPerPage?: number
  rowsPerPageOptions?: number[]
  emptyMessage?: string
}

function JobCardSkeleton() {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Skeleton variant="text" width="70%" height={28} />
        <Skeleton variant="text" width="45%" />
        <Skeleton variant="text" width="55%" />
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="90%" />
      </CardContent>
    </Card>
  )
}

function JobCard({ job }: { job: Job }) {
  const meta = [job.location, job.employmentType, job.postedAt]
    .filter(Boolean)
    .join(' · ')

  return (
    <Card
      variant="outlined"
      component="article"
      aria-labelledby={`job-title-${job.id}`}
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography
          id={`job-title-${job.id}`}
          variant="h6"
          component="h2"
          gutterBottom
        >
          {job.title}
        </Typography>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          {job.companyName}
        </Typography>
        {meta ? (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {meta}
          </Typography>
        ) : null}
        {job.summary ? (
          <Typography variant="body2">{job.summary}</Typography>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function JobList({
  fetchJobs,
  title = 'Open positions',
  initialRowsPerPage = 10,
  rowsPerPageOptions = [5, 10, 25],
  emptyMessage = 'No jobs match the current criteria.',
}: JobListProps) {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage)
  const [jobs, setJobs] = useState<Job[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchJobs({
          page: page + 1,
          pageSize: rowsPerPage,
          signal: controller.signal,
        })
        if (!controller.signal.aborted) {
          setJobs(result.jobs)
          setTotalCount(result.totalCount)
        }
      } catch (err) {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error ? err.message : 'Unable to load jobs.'
        setError(message)
        setJobs([])
        setTotalCount(0)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => controller.abort()
  }, [fetchJobs, page, rowsPerPage])

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const showSkeletons = loading && jobs.length === 0
  const skeletonCount = rowsPerPage

  return (
    <Box
      component="section"
      aria-labelledby="job-list-heading"
      aria-busy={loading}
      aria-live="polite"
    >
      <Typography id="job-list-heading" variant="h5" component="h1" gutterBottom>
        {title}
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} role="alert">
          {error}
        </Alert>
      ) : null}

      <Box sx={{ position: 'relative', minHeight: 120 }}>
        {loading && jobs.length > 0 ? (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'action.hover',
              opacity: 0.6,
              zIndex: 1,
              borderRadius: 1,
            }}
            aria-hidden
          >
            <CircularProgress />
          </Box>
        ) : null}

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          {showSkeletons
            ? Array.from({ length: skeletonCount }, (_, index) => (
                <JobCardSkeleton key={index} />
              ))
            : jobs.map((job) => <JobCard key={job.id} job={job} />)}
        </Box>

        {!loading && jobs.length === 0 && !error ? (
          <Typography variant="body1" sx={{ mt: 2 }}>
            {emptyMessage}
          </Typography>
        ) : null}
      </Box>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage="Rows per page"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`
        }
        sx={{ borderTop: 1, borderColor: 'divider', mt: 2 }}
      />
    </Box>
  )
}
