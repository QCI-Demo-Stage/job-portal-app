import { useCallback, useEffect, useState } from 'react';
import {
  deleteJob,
  listEmployerJobs,
  JobServiceError,
  type JobPosting,
} from '../../services/jobService';
import { isEmployer } from '../../utils/auth';
import { notifyJobActionError, notifySuccess } from '../../utils/toast';
import { JobPostingForm } from './JobPostingForm';
import styles from './EmployerDashboard.module.css';

function statusClass(status: string): string {
  if (status === 'published') return `${styles.status} ${styles.statusPublished}`;
  if (status === 'draft') return `${styles.status} ${styles.statusDraft}`;
  return styles.status;
}

export function EmployerDashboard() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canManage = isEmployer();

  const loadJobs = useCallback(async () => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { jobs: list } = await listEmployerJobs({ pageSize: 50 });
      setJobs(list);
    } catch (e) {
      const message = e instanceof JobServiceError ? e.message : 'Unable to load your job postings.';
      setError(message);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const openCreate = () => {
    setEditingJob(null);
    setShowForm(true);
  };

  const openEdit = (job: JobPosting) => {
    setEditingJob(job);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingJob(null);
  };

  const onSaved = () => {
    closeForm();
    void loadJobs();
  };

  const onDelete = async (job: JobPosting) => {
    const confirmed = window.confirm(`Delete "${job.title}"? This cannot be undone.`);
    if (!confirmed) {
      return;
    }
    setDeletingId(job.id);
    try {
      await deleteJob(job.id);
      notifySuccess('Job posting deleted.');
      await loadJobs();
    } catch (err) {
      notifyJobActionError(err, 'Could not delete job posting.');
    } finally {
      setDeletingId(null);
    }
  };

  if (!canManage) {
    return (
      <div className={styles.restricted} role="status">
        <p>
          <strong>Employer access required.</strong> Sign in with an employer account to create and
          manage job postings.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h2 id="employer-dashboard-heading">Your job postings</h2>
        {!showForm && (
          <button type="button" className={styles.btnPrimary} onClick={openCreate}>
            Post a job
          </button>
        )}
      </header>

      {showForm && (
        <JobPostingForm editingJob={editingJob} onSaved={onSaved} onCancel={closeForm} />
      )}

      <section className={styles.panel} aria-labelledby="employer-jobs-table-heading">
        <h3 id="employer-jobs-table-heading" className="visually-hidden">
          Job postings list
        </h3>
        {loading && <p className={styles.loading}>Loading job postings…</p>}
        {!loading && error && (
          <p className={styles.error} role="alert">
            {error}{' '}
            <button type="button" className={styles.btn} onClick={() => void loadJobs()}>
              Retry
            </button>
          </p>
        )}
        {!loading && !error && jobs.length === 0 && (
          <p className={styles.muted}>No job postings yet. Create your first listing.</p>
        )}
        {!loading && !error && jobs.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Location</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td>{job.title}</td>
                  <td>{job.location ?? '—'}</td>
                  <td>
                    <span className={statusClass(job.status)}>{job.status}</span>
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.btn}
                        onClick={() => openEdit(job)}
                        disabled={deletingId === job.id}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={styles.btnDanger}
                        onClick={() => void onDelete(job)}
                        disabled={deletingId === job.id}
                        aria-busy={deletingId === job.id}
                      >
                        {deletingId === job.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
