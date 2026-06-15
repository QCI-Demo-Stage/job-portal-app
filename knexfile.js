require('dotenv').config();

const pgConnection = process.env.DATABASE_URL || {
  host: process.env.PGHOST || '127.0.0.1',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'job_portal',
};

/**
 * @type { Record<string, import('knex').Knex.Config> }
 */
module.exports = {
  development: {
    client: 'pg',
    connection: pgConnection,
    pool: { min: 0, max: 10 },
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations',
    },
  },
  test: {
    client: 'sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
    pool: { min: 0, max: 1 },
  },
  production: {
    client: 'pg',
    connection: pgConnection,
    pool: { min: 0, max: 10 },
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations',
    },
  },
};
