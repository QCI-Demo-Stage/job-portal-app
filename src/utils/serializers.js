/**
 * @param {Record<string, unknown>} row
 */
function serializeJob(row) {
  return {
    id: String(row.id),
    employerId: row.employer_id,
    title: row.title,
    description: row.description,
    location: row.location,
    employmentType: row.employment_type,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    status: row.status,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * @param {Record<string, unknown>} row
 */
function serializeApplication(row) {
  return {
    id: String(row.id),
    jobId: String(row.job_id),
    applicantId: row.applicant_id,
    status: row.status,
    coverLetter: row.cover_letter,
    resumeUrl: row.resume_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = { serializeJob, serializeApplication };
