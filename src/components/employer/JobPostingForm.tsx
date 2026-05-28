import { useEffect, useState, type FormEvent } from 'react';
import {
  createJob,
  updateJob,
  type CreateJobPayload,
  type EmploymentType,
  type JobPosting,
  type JobStatus,
} from '../../services/jobService';
import { notifyError, notifyJobActionError, notifySuccess } from '../../utils/toast';
import styles from './EmployerDashboard.module.css';

const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'temporary', label: 'Temporary' },
];

const STATUSES: { value: JobStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' },
  { value: 'archived', label: 'Archived' },
];

export interface JobPostingFormProps {
  editingJob: JobPosting | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function JobPostingForm({ editingJob, onSaved, onCancel }: JobPostingFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('full_time');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [status, setStatus] = useState<JobStatus>('draft');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingJob) {
      setTitle(editingJob.title);
      setDescription(editingJob.description);
      setLocation(editingJob.location ?? '');
      setEmploymentType(editingJob.employmentType);
      setSalaryMin(editingJob.salaryMin != null ? String(editingJob.salaryMin) : '');
      setSalaryMax(editingJob.salaryMax != null ? String(editingJob.salaryMax) : '');
      setStatus(editingJob.status);
    } else {
      setTitle('');
      setDescription('');
      setLocation('');
      setEmploymentType('full_time');
      setSalaryMin('');
      setSalaryMax('');
      setStatus('draft');
    }
  }, [editingJob]);

  const buildPayload = (): CreateJobPayload | null => {
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    if (!trimmedTitle) {
      notifyError('Title is required.');
      return null;
    }
    if (!trimmedDescription) {
      notifyError('Description is required.');
      return null;
    }
    const payload: CreateJobPayload = {
      title: trimmedTitle,
      description: trimmedDescription,
      employmentType,
      status,
    };
    const loc = location.trim();
    if (loc) {
      payload.location = loc;
    }
    const min = salaryMin.trim() ? Number(salaryMin) : undefined;
    const max = salaryMax.trim() ? Number(salaryMax) : undefined;
    if (min != null && Number.isNaN(min)) {
      notifyError('Minimum salary must be a number.');
      return null;
    }
    if (max != null && Number.isNaN(max)) {
      notifyError('Maximum salary must be a number.');
      return null;
    }
    if (min != null && max != null && min > max) {
      notifyError('Minimum salary cannot exceed maximum salary.');
      return null;
    }
    if (min != null) payload.salaryMin = min;
    if (max != null) payload.salaryMax = max;
    return payload;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) {
      return;
    }
    setSubmitting(true);
    try {
      if (editingJob) {
        await updateJob(editingJob.id, payload);
        notifySuccess('Job posting updated.');
      } else {
        await createJob(payload);
        notifySuccess('Job posting created.');
      }
      onSaved();
    } catch (err) {
      notifyJobActionError(
        err,
        editingJob ? 'Could not update job posting.' : 'Could not create job posting.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.panel} aria-labelledby="job-form-heading">
      <h3 id="job-form-heading">{editingJob ? 'Edit job posting' : 'New job posting'}</h3>
      <form className={styles.form} onSubmit={(ev) => void onSubmit(ev)} noValidate>
        <div className={styles.field}>
          <label htmlFor="job-title">Title</label>
          <input
            id="job-title"
            name="title"
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="job-description">Description</label>
          <textarea
            id="job-description"
            name="description"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
          />
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="job-location">Location</label>
            <input
              id="job-location"
              name="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={submitting}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="job-employment-type">Employment type</label>
            <select
              id="job-employment-type"
              name="employmentType"
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
              disabled={submitting}
            >
              {EMPLOYMENT_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="job-salary-min">Salary min</label>
            <input
              id="job-salary-min"
              name="salaryMin"
              type="number"
              min={0}
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              disabled={submitting}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="job-salary-max">Salary max</label>
            <input
              id="job-salary-max"
              name="salaryMax"
              type="number"
              min={0}
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              disabled={submitting}
            />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="job-status">Status</label>
          <select
            id="job-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as JobStatus)}
            disabled={submitting}
          >
            {STATUSES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.actions}>
          <button type="submit" className={styles.btnPrimary} disabled={submitting}>
            {submitting ? 'Saving…' : editingJob ? 'Save changes' : 'Create posting'}
          </button>
          <button type="button" className={styles.btn} onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
