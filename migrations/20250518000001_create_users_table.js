/**
 * Users table aligned with Job Portal MVP authentication needs.
 * PostgreSQL 13+ provides gen_random_uuid() without extensions.
 * @param { import('knex').Knex } knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('first_name', 100).nullable();
    table.string('last_name', 100).nullable();
    table.string('role', 32).notNullable().defaultTo('candidate');
    table.timestamp('email_verified_at', { useTz: true }).nullable();
    table.string('email_verification_token', 128).nullable();
    table.timestamps(true, true);
  });
};

/**
 * @param { import('knex').Knex } knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('users');
};
