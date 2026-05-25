import { useCallback } from 'react'
import Container from '@mui/material/Container'
import {
  JobList,
  type FetchJobsParams,
  type Job,
  type PaginatedJobsResponse,
} from './components/JobList'

const MOCK_TOTAL = 47

function buildMockJobs(): Job[] {
  return Array.from({ length: MOCK_TOTAL }, (_, i) => ({
    id: String(i + 1),
    title: `Role title ${i + 1}`,
    companyName: `Company ${((i % 5) + 1).toString()}`,
    location: ['Remote', 'Austin, TX', 'Berlin'][i % 3] ?? 'Remote',
    employmentType: ['Full-time', 'Contract'][i % 2] ?? 'Full-time',
    postedAt: `2026-05-${String((i % 28) + 1).padStart(2, '0')}`,
    summary:
      'Own delivery for a product slice, collaborate with design and hiring partners, and ship iteratively.',
  }))
}

const ALL_JOBS = buildMockJobs()

export default function App() {
  const fetchJobs = useCallback(
    async ({
      page,
      pageSize,
      signal,
    }: FetchJobsParams): Promise<PaginatedJobsResponse> => {
      await new Promise((resolve) => setTimeout(resolve, 250))
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
      const start = (page - 1) * pageSize
      const jobs = ALL_JOBS.slice(start, start + pageSize)
      return { jobs, totalCount: ALL_JOBS.length }
    },
    [],
  )

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <JobList fetchJobs={fetchJobs} title="Job listings" />
    </Container>
  )
}
