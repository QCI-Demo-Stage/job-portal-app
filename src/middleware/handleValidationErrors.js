const { validationResult } = require('express-validator');

/**
 * Sends 400 with express-validator errors when the request fails validation.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array({ onlyFirstError: false }) });
  }
  return next();
}

module.exports = { handleValidationErrors };
