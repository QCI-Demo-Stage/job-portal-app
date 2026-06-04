const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');
const { createUser, VALID_PASSWORD } = require('./helpers/factories');

describe('Authentication API', () => {
  describe('POST /auth/register', () => {
    it('registers a new candidate and returns user profile', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'candidate@example.com',
        password: VALID_PASSWORD,
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'candidate',
      });

      expect(res.status).toBe(201);
      expect(res.body.message).toMatch(/verify your email/i);
      expect(res.body.user).toMatchObject({
        email: 'candidate@example.com',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'candidate',
        emailVerified: false,
      });

      const row = await db('users').where({ email: 'candidate@example.com' }).first();
      expect(row).toBeTruthy();
      expect(row.password_hash).not.toBe(VALID_PASSWORD);
    });

    it('rejects duplicate email registration', async () => {
      await request(app).post('/auth/register').send({
        email: 'dup@example.com',
        password: VALID_PASSWORD,
      });

      const res = await request(app).post('/auth/register').send({
        email: 'dup@example.com',
        password: VALID_PASSWORD,
      });

      expect(res.status).toBe(409);
      expect(res.body.errors[0].path).toBe('email');
    });

    it('returns 400 when password policy is not met', async () => {
      const res = await request(app).post('/auth/register').send({
        email: 'weak@example.com',
        password: 'short',
      });

      expect(res.status).toBe(400);
      expect(res.body.errors.length).toBeGreaterThan(0);
    });
  });

  describe('POST /auth/login', () => {
    it('returns JWT tokens for valid credentials', async () => {
      const { email } = await createUser({
        email: 'login@example.com',
        role: 'employer',
      });

      const res = await request(app).post('/auth/login').send({
        email,
        password: VALID_PASSWORD,
      });

      expect(res.status).toBe(200);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.tokenType).toBe('Bearer');
      expect(res.body.user).toMatchObject({
        email,
        role: 'employer',
      });
    });

    it('returns 401 for invalid password', async () => {
      const { email } = await createUser({ email: 'badpass@example.com' });

      const res = await request(app).post('/auth/login').send({
        email,
        password: 'WrongPass1!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid email or password/i);
    });

    it('returns 400 when email is missing', async () => {
      const res = await request(app).post('/auth/login').send({
        password: VALID_PASSWORD,
      });

      expect(res.status).toBe(400);
      expect(res.body.errors).toBeDefined();
    });
  });
});
