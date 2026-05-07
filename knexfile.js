/**
 * Knex configuration for PostgreSQL.
 * Set DATABASE_URL or PG* variables for CI and local runs.
 * @type { import('knex').Knex.Config }
 */
function connection() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  return {
    host: process.env.PGHOST || '127.0.0.1',
    port: parseInt(process.env.PGPORT || '5432', 10),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    database: process.env.PGDATABASE || 'job_portal',
    ssl:
      process.env.PGSSLMODE === 'require'
        ? { rejectUnauthorized: process.env.PGSSL_REJECT_UNAUTHORIZED !== 'false' }
        : false,
  };
}

module.exports = {
  client: 'pg',
  connection: connection(),
  pool: { min: 2, max: 10 },
  migrations: {
    tableName: 'knex_migrations',
    directory: './migrations',
  },
};
