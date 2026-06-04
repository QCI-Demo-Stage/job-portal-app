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

describe('Jobs CRUD API', () => {
  let employer;
  let otherEmployer;

  beforeEach(async () => {
    employer = await createUser({ email: 'employer@example.com', role: 'employer' });
    otherEmployer = await createUser({ email: 'other@example.com', role: 'employer' });
  });

  describe('POST /jobs', () => {
    it('creates a job posting for an authenticated employer', async () => {
      const res = await request(app)
        .post('/jobs')
        .set(authHeader(employer))
        .send({
          title: 'Senior Engineer',
          description: 'Build APIs',
          location: 'Austin, TX',
          employmentType: 'full_time',
          status: 'published',
        });

      expect(res.status).toBe(201);
      expect(res.body.job).toMatchObject({
        title: 'Senior Engineer',
        status: 'published',
        employerId: employer.id,
      });
    });

    it('returns 401 without authentication', async () => {
      const res = await request(app).post('/jobs').send({
        title: 'Open Role',
        description: 'Details',
      });

      expect(res.status).toBe(401);
    });

    it('returns 403 when a candidate tries to create a job', async () => {
      const candidate = await createUser({ email: 'cand@example.com', role: 'candidate' });

      const res = await request(app)
        .post('/jobs')
        .set(authHeader(candidate))
        .send({
          title: 'Blocked',
          description: 'Nope',
        });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /jobs', () => {
    it('lists published jobs with optional search filter', async () => {
      await createJob(employer.id, { title: 'React Developer', status: 'published' });
      await createJob(employer.id, { title: 'Python Analyst', status: 'published' });
      await createJob(employer.id, { title: 'Draft Role', status: 'draft' });

      const res = await request(app).get('/jobs').query({ search: 'react' });

      expect(res.status).toBe(200);
      expect(res.body.jobs).toHaveLength(1);
      expect(res.body.jobs[0].title).toBe('React Developer');
    });
  });

  describe('GET /jobs/:id', () => {
    it('returns a published job by id', async () => {
      const { id } = await createJob(employer.id, { title: 'Public Job' });

      const res = await request(app).get(`/jobs/${id}`);

      expect(res.status).toBe(200);
      expect(res.body.job.id).toBe(String(id));
    });

    it('returns 404 for unknown job id', async () => {
      const res = await request(app).get('/jobs/99999');
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /jobs/:id', () => {
    it('updates a job owned by the employer', async () => {
      const { id } = await createJob(employer.id, { title: 'Original Title', status: 'draft' });

      const res = await request(app)
        .put(`/jobs/${id}`)
        .set(authHeader(employer))
        .send({ title: 'Updated Title', status: 'published' });

      expect(res.status).toBe(200);
      expect(res.body.job.title).toBe('Updated Title');
      expect(res.body.job.status).toBe('published');
    });

    it('returns 403 when another employer updates the job', async () => {
      const { id } = await createJob(employer.id, { title: 'Owned Job' });

      const res = await request(app)
        .put(`/jobs/${id}`)
        .set(authHeader(otherEmployer))
        .send({ title: 'Stolen' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /jobs/:id', () => {
    it('deletes a job owned by the employer', async () => {
      const { id } = await createJob(employer.id, { title: 'To Delete' });

      const res = await request(app).delete(`/jobs/${id}`).set(authHeader(employer));

      expect(res.status).toBe(204);

      const getRes = await request(app).get(`/jobs/${id}`);
      expect(getRes.status).toBe(404);
    });
  });
});
