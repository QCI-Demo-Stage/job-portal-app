/**
 * Creates an in-memory SQLite schema mirroring the PostgreSQL MVP tables.
 * Used as the isolated test database layer (separate from development/production).
 *
 * @param {import('knex').Knex} db
 */
async function resetTestSchema(db) {
  await db.schema.dropTableIfExists('applications');
  await db.schema.dropTableIfExists('jobs');
  await db.schema.dropTableIfExists('users');

  await db.schema.createTable('users', (table) => {
    table.uuid('id').primary();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('first_name', 100).nullable();
    table.string('last_name', 100).nullable();
    table.string('role', 32).notNullable().defaultTo('candidate');
    table.timestamp('email_verified_at').nullable();
    table.string('email_verification_token', 128).nullable();
    table.timestamps(true, true);
  });

  await db.schema.createTable('jobs', (table) => {
    table.increments('id').primary();
    table.uuid('employer_id').notNullable().references('id').inTable('users');
    table.string('title', 200).notNullable();
    table.text('description').notNullable();
    table.string('location', 200).nullable();
    table.string('employment_type', 32).notNullable().defaultTo('full_time');
    table.integer('salary_min').unsigned().nullable();
    table.integer('salary_max').unsigned().nullable();
    table.string('status', 32).notNullable().defaultTo('draft');
    table.timestamp('published_at').nullable();
    table.timestamp('created_at').notNullable();
    table.timestamp('updated_at').notNullable();
    table.unique(['title']);
  });

  await db.schema.createTable('applications', (table) => {
    table.increments('id').primary();
    table.integer('job_id').unsigned().notNullable().references('id').inTable('jobs');
    table.uuid('applicant_id').notNullable().references('id').inTable('users');
    table.string('status', 32).notNullable().defaultTo('submitted');
    table.text('cover_letter').nullable();
    table.string('resume_url', 500).nullable();
    table.timestamp('created_at').notNullable();
    table.timestamp('updated_at').notNullable();
    table.unique(['job_id', 'applicant_id']);
  });
}

/**
 * @param {import('knex').Knex} db
 */
async function truncateTables(db) {
  await db('applications').del();
  await db('jobs').del();
  await db('users').del();
}

module.exports = { resetTestSchema, truncateTables };
