/**
 * Jobs: postings owned by employer users.
 * Unique index on title per product requirement (prevents duplicate listing titles).
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('jobs', (table) => {
    table.bigIncrements('id').primary();
    table
      .bigInteger('employer_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .onUpdate('CASCADE')
      .onDelete('CASCADE');
    table.string('title', 200).notNullable();
    table.text('description').notNullable();
    table.string('location', 200).nullable();
    table.string('employment_type', 32).notNullable().defaultTo('full_time');
    table.integer('salary_min').unsigned().nullable();
    table.integer('salary_max').unsigned().nullable();
    table.string('status', 32).notNullable().defaultTo('draft');
    table.timestamp('published_at', { useTz: true }).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.raw(`
    ALTER TABLE jobs
      ADD CONSTRAINT jobs_employment_type_check
      CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'internship', 'temporary'))
  `);
  await knex.raw(`
    ALTER TABLE jobs
      ADD CONSTRAINT jobs_status_check
      CHECK (status IN ('draft', 'published', 'closed', 'archived'))
  `);
  await knex.raw(`
    ALTER TABLE jobs
      ADD CONSTRAINT jobs_title_len_chk
      CHECK (char_length(trim(title)) >= 1 AND char_length(title) <= 200)
  `);
  await knex.raw(`
    ALTER TABLE jobs
      ADD CONSTRAINT jobs_salary_range_chk
      CHECK (
        salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max
      )
  `);

  await knex.raw('CREATE UNIQUE INDEX jobs_title_unique_idx ON jobs (title)');
};

exports.down = async function down(knex) {
  await knex.raw('DROP INDEX IF EXISTS jobs_title_unique_idx');
  await knex.schema.dropTableIfExists('jobs');
};
