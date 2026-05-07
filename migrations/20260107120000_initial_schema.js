/**
 * OWASP-oriented constraints: strong typing via CHECK, FK integrity,
 * unique email, unique application per candidate per job.
 */

exports.up = async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.bigIncrements('id').primary();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table
      .enu('role', ['employer', 'candidate'], {
        useNative: true,
        enumName: 'user_role',
      })
      .notNullable()
      .index();
    table.string('full_name', 255).notNullable();
    table.string('company_name', 255).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.raw(`
    ALTER TABLE users ADD CONSTRAINT users_company_role_chk
    CHECK (
      (role = 'candidate' AND company_name IS NULL)
      OR (role = 'employer' AND company_name IS NOT NULL)
    )
  `);

  await knex.schema.raw(`
    ALTER TABLE users ADD CONSTRAINT users_email_format_chk
    CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')
  `);

  await knex.schema.createTable('jobs', (table) => {
    table.bigIncrements('id').primary();
    table
      .bigInteger('employer_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE')
      .index();
    table.string('title', 255).notNullable();
    table.text('description').notNullable();
    table.string('location', 255).notNullable();
    table
      .enu('employment_type', ['full_time', 'part_time', 'contract', 'internship'], {
        useNative: true,
        enumName: 'employment_type',
      })
      .notNullable();
    table
      .enu('status', ['draft', 'published', 'closed'], {
        useNative: true,
        enumName: 'job_status',
      })
      .notNullable()
      .defaultTo('published')
      .index();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('applications', (table) => {
    table.bigIncrements('id').primary();
    table
      .bigInteger('job_id')
      .notNullable()
      .references('id')
      .inTable('jobs')
      .onDelete('CASCADE')
      .index();
    table
      .bigInteger('candidate_id')
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE')
      .index();
    table
      .enu('status', ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'], {
        useNative: true,
        enumName: 'application_status',
      })
      .notNullable()
      .defaultTo('pending')
      .index();
    table.text('cover_letter').nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(['job_id', 'candidate_id'], 'applications_job_candidate_unique');
  });

  await knex.schema.raw(`
    CREATE OR REPLACE FUNCTION enforce_job_employer_role()
    RETURNS TRIGGER AS $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = NEW.employer_id AND u.role = 'employer'
      ) THEN
        RAISE EXCEPTION 'jobs.employer_id must reference a user with role employer';
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER jobs_employer_must_be_employer
    BEFORE INSERT OR UPDATE OF employer_id ON jobs
    FOR EACH ROW EXECUTE FUNCTION enforce_job_employer_role();
  `);

  await knex.schema.raw(`
    CREATE OR REPLACE FUNCTION enforce_application_candidate_role()
    RETURNS TRIGGER AS $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = NEW.candidate_id AND u.role = 'candidate'
      ) THEN
        RAISE EXCEPTION 'applications.candidate_id must reference a user with role candidate';
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER applications_candidate_must_be_candidate
    BEFORE INSERT OR UPDATE OF candidate_id ON applications
    FOR EACH ROW EXECUTE FUNCTION enforce_application_candidate_role();
  `);
};

exports.down = async function down(knex) {
  await knex.schema.raw(`
    DROP TRIGGER IF EXISTS applications_candidate_must_be_candidate ON applications;
    DROP FUNCTION IF EXISTS enforce_application_candidate_role();
    DROP TRIGGER IF EXISTS jobs_employer_must_be_employer ON jobs;
    DROP FUNCTION IF EXISTS enforce_job_employer_role();
  `);

  await knex.schema.dropTableIfExists('applications');
  await knex.schema.dropTableIfExists('jobs');
  await knex.schema.dropTableIfExists('users');

  await knex.raw('DROP TYPE IF EXISTS application_status');
  await knex.raw('DROP TYPE IF EXISTS job_status');
  await knex.raw('DROP TYPE IF EXISTS employment_type');
  await knex.raw('DROP TYPE IF EXISTS user_role');
};
