/**
 * Indexes for GET /jobs search, filter, and sort queries.
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  await knex.raw(
    'CREATE INDEX IF NOT EXISTS jobs_status_created_at_idx ON jobs (status, created_at DESC)',
  );
  await knex.raw(
    'CREATE INDEX IF NOT EXISTS jobs_location_idx ON jobs (location) WHERE location IS NOT NULL',
  );
  await knex.raw(
    'CREATE INDEX IF NOT EXISTS jobs_employment_type_idx ON jobs (employment_type)',
  );
  await knex.raw(
    'CREATE INDEX IF NOT EXISTS jobs_title_lower_idx ON jobs (LOWER(title))',
  );
};

exports.down = async function down(knex) {
  await knex.raw('DROP INDEX IF EXISTS jobs_title_lower_idx');
  await knex.raw('DROP INDEX IF EXISTS jobs_employment_type_idx');
  await knex.raw('DROP INDEX IF EXISTS jobs_location_idx');
  await knex.raw('DROP INDEX IF EXISTS jobs_status_created_at_idx');
};
