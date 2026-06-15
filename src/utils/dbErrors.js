/**
 * Detects unique-constraint violations across PostgreSQL and SQLite.
 * @param {unknown} err
 */
function isUniqueViolation(err) {
  if (!err || typeof err !== 'object') {
    return false;
  }
  const code = /** @type {{ code?: string }} */ (err).code;
  return code === '23505' || code === 'SQLITE_CONSTRAINT';
}

module.exports = { isUniqueViolation };
