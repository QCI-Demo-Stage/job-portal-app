const crypto = require('crypto');
const bcrypt = require('bcrypt');
const db = require('../../src/db');

const VALID_PASSWORD = 'SecurePass1!';

/**
 * @param {Partial<{ email: string, password: string, role: string, firstName: string }>} overrides
 */
async function createUser(overrides = {}) {
  const id = overrides.id || crypto.randomUUID();
  const email = overrides.email || `user-${id.slice(0, 8)}@example.com`;
  const password = overrides.password || VALID_PASSWORD;
  const role = overrides.role || 'candidate';

  await db('users').insert({
    id,
    email,
    password_hash: await bcrypt.hash(password, 4),
    first_name: overrides.firstName || 'Test',
    last_name: overrides.lastName || 'User',
    role,
    email_verified_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  return { id, email, password, role };
}

/**
 * @param {string} employerId
 * @param {Partial<{ title: string, status: string }>} overrides
 */
async function createJob(employerId, overrides = {}) {
  const title = overrides.title || `Job ${crypto.randomBytes(4).toString('hex')}`;
  const status = overrides.status || 'published';
  const now = new Date().toISOString();

  const inserted = await db('jobs')
    .insert({
      employer_id: employerId,
      title,
      description: overrides.description || 'Test job description',
      location: overrides.location || 'Remote',
      employment_type: 'full_time',
      status,
      published_at: status === 'published' ? now : null,
      created_at: now,
      updated_at: now,
    })
    .returning('id');

  const id = Array.isArray(inserted) ? inserted[0].id : inserted;
  return { id, title, status };
}

module.exports = { createUser, createJob, VALID_PASSWORD };
