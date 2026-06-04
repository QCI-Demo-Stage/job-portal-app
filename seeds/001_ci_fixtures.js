const bcrypt = require('bcrypt');

const DEMO_PASSWORD = 'TestPass#1234';

/**
 * Minimal fixtures for Newman / local integration tests.
 * @param { import('knex').Knex } knex
 */
exports.seed = async function seed(knex) {
  await knex('applications').del();
  await knex('jobs').del();
  await knex('users').del();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const [employer] = await knex('users')
    .insert({
      email: 'employer@jobportal.test',
      password_hash: passwordHash,
      first_name: 'Acme',
      last_name: 'Recruiting',
      role: 'employer',
      email_verified_at: knex.fn.now(),
    })
    .returning(['id']);

  const [candidate] = await knex('users')
    .insert({
      email: 'candidate@jobportal.test',
      password_hash: passwordHash,
      first_name: 'Casey',
      last_name: 'Candidate',
      role: 'candidate',
      email_verified_at: knex.fn.now(),
    })
    .returning(['id']);

  await knex('jobs').insert([
    {
      employer_id: employer.id,
      title: 'Senior Full-Stack Engineer',
      description: 'Build features across React and Node.js with PostgreSQL.',
      location: 'Remote (US)',
      employment_type: 'full_time',
      salary_min: 120000,
      salary_max: 165000,
      status: 'published',
      published_at: knex.fn.now(),
    },
    {
      employer_id: employer.id,
      title: 'Product Designer',
      description: 'Lead UX for employer and candidate workflows.',
      location: 'New York, NY',
      employment_type: 'full_time',
      status: 'draft',
    },
  ]);
};
