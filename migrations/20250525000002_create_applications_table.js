/**
 * Applications: a candidate applies to a job once (unique pair).
 * applicant_id references users.id (UUID); job_id references jobs.id (bigint).
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('applications', (table) => {
    table.bigIncrements('id').primary();
    table
      .bigInteger('job_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('jobs')
      .onUpdate('CASCADE')
      .onDelete('CASCADE');
    table
      .uuid('applicant_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onUpdate('CASCADE')
      .onDelete('CASCADE');
    table.string('status', 32).notNullable().defaultTo('submitted');
    table.text('cover_letter').nullable();
    table.string('resume_url', 500).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.unique(['job_id', 'applicant_id'], {
      indexName: 'applications_job_applicant_unique',
    });
  });

  await knex.raw(`
    ALTER TABLE applications
      ADD CONSTRAINT applications_status_check
      CHECK (status IN ('submitted', 'under_review', 'shortlisted', 'rejected', 'withdrawn', 'hired'))
  `);
  await knex.raw(`
    ALTER TABLE applications
      ADD CONSTRAINT applications_cover_letter_len_chk
      CHECK (cover_letter IS NULL OR char_length(cover_letter) <= 10000)
  `);
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('applications');
};
