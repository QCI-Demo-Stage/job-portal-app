/**
 * Entry point matching the project convention name `seed.js`.
 * Knex is configured (see knexfile.js) to run files under `./seeds/`;
 * run `npm run seed` or `npx knex seed:run`.
 */
module.exports = require('./seeds/seed');
