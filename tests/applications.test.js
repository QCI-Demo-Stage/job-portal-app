const request = require('supertest');
const app = require('../src/app');
const { signAccessToken } = require('../src/services/authTokens');
const { createUser, createJob } = require('./helpers/factories');

function authHeader(user) {
  const token = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  return { Authorization: `Bearer ${token}` };
}

describe('Application workflow API', () => {
  let employer;
  let candidate;
  let publishedJob;

  beforeEach(async () => {
    employer = await createUser({ email: 'emp-app@example.com', role: 'employer' });
    candidate = await createUser({ email: 'cand-app@example.com', role: 'candidate' });
    publishedJob = await createJob(employer.id, {
      title: 'Apply Here',
      status: 'published',
    });
  });

  describe('POST /applications', () => {
    it('submits an application for a published job', async () => {
      const res = await request(app).post('/applications').send({
        jobId: publishedJob.id,
        applicantId: candidate.id,
        coverLetter: 'I am interested in this role.',
        resumeUrl: 'https://cdn.example.com/resume.pdf',
      });

      expect(res.status).toBe(201);
      expect(res.body.application).toMatchObject({
        jobId: String(publishedJob.id),
        applicantId: candidate.id,
        status: 'submitted',
        coverLetter: 'I am interested in this role.',
      });
    });

    it('returns 409 when the candidate applies twice to the same job', async () => {
      const payload = {
        jobId: publishedJob.id,
        applicantId: candidate.id,
      };

      await request(app).post('/applications').send(payload);

      const res = await request(app).post('/applications').send(payload);

      expect(res.status).toBe(409);
      expect(res.body.errors[0].path).toBe('jobId');
    });

    it('returns 400 when job is not published', async () => {
      const draftJob = await createJob(employer.id, { title: 'Draft Only', status: 'draft' });

      const res = await request(app).post('/applications').send({
        jobId: draftJob.id,
        applicantId: candidate.id,
      });

      expect(res.status).toBe(400);
      expect(res.body.errors[0].msg).toMatch(/not accepting applications/i);
    });
  });

  describe('GET /applications/:id', () => {
    it('allows the applicant to fetch their application', async () => {
      const createRes = await request(app).post('/applications').send({
        jobId: publishedJob.id,
        applicantId: candidate.id,
      });
      const applicationId = createRes.body.application.id;

      const res = await request(app)
        .get(`/applications/${applicationId}`)
        .set(authHeader(candidate));

      expect(res.status).toBe(200);
      expect(res.body.application.id).toBe(applicationId);
    });

    it('allows the job employer to fetch an application', async () => {
      const createRes = await request(app).post('/applications').send({
        jobId: publishedJob.id,
        applicantId: candidate.id,
      });
      const applicationId = createRes.body.application.id;

      const res = await request(app)
        .get(`/applications/${applicationId}`)
        .set(authHeader(employer));

      expect(res.status).toBe(200);
      expect(res.body.application.status).toBe('submitted');
    });

    it('returns 401 without a bearer token', async () => {
      const res = await request(app).get('/applications/1');
      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /applications/:id/status', () => {
    it('lets the employer update application status', async () => {
      const createRes = await request(app).post('/applications').send({
        jobId: publishedJob.id,
        applicantId: candidate.id,
      });
      const applicationId = createRes.body.application.id;

      const res = await request(app)
        .patch(`/applications/${applicationId}/status`)
        .set(authHeader(employer))
        .send({ status: 'under_review' });

      expect(res.status).toBe(200);
      expect(res.body.application.status).toBe('under_review');
    });

    it('returns 403 when a candidate tries to update status', async () => {
      const createRes = await request(app).post('/applications').send({
        jobId: publishedJob.id,
        applicantId: candidate.id,
      });
      const applicationId = createRes.body.application.id;

      const res = await request(app)
        .patch(`/applications/${applicationId}/status`)
        .set(authHeader(candidate))
        .send({ status: 'hired' });

      expect(res.status).toBe(403);
    });
  });
});
