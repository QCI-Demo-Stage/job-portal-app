process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-at-least-32-characters-long';
process.env.BCRYPT_ROUNDS = '4';

const db = require('../src/db');
const { resetTestSchema, truncateTables } = require('./helpers/schema');

beforeAll(async () => {
  await resetTestSchema(db);
});

beforeEach(async () => {
  await truncateTables(db);
});

afterAll(async () => {
  await db.destroy();
});
