/**
 * Users: identity, credentials (hash only), and RBAC role.
 * Constraints follow defense-in-depth (length, format, enumerated role).
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.bigIncrements('id').primary();
    table.string('email', 255).notNullable();
    table.string('password_hash', 255).notNullable();
    table.string('role', 32).notNullable();
    table.string('first_name', 100).notNullable();
    table.string('last_name', 100).notNullable();
    table.string('phone', 32).nullable();
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.raw(`
    ALTER TABLE users
      ADD CONSTRAINT users_role_check
      CHECK (role IN ('employer', 'candidate', 'admin'))
  `);
  await knex.raw(`
    ALTER TABLE users
      ADD CONSTRAINT users_email_len_chk
      CHECK (char_length(trim(email)) >= 3 AND char_length(email) <= 255)
  `);
  await knex.raw(`
    ALTER TABLE users
      ADD CONSTRAINT users_email_format_chk
      CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')
  `);
  await knex.raw(`
    ALTER TABLE users
      ADD CONSTRAINT users_password_hash_len_chk
      CHECK (char_length(password_hash) >= 8 AND char_length(password_hash) <= 255)
  `);

  await knex.raw(
    'CREATE UNIQUE INDEX users_email_unique_idx ON users (LOWER(TRIM(email)))',
  );
};

exports.down = async function down(knex) {
  await knex.raw('DROP INDEX IF EXISTS users_email_unique_idx');
  await knex.schema.dropTableIfExists('users');
};
