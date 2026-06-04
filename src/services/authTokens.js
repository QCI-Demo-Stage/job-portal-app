const jwt = require('jsonwebtoken');

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to a strong value (at least 32 characters)');
  }
  return secret;
}

const signOptions = { algorithm: 'HS256' };

/**
 * @param {{ sub: string, email: string, role: string }} claims
 */
function signAccessToken(claims) {
  const expiresIn = process.env.JWT_ACCESS_EXPIRES || '15m';
  return jwt.sign(
    { sub: claims.sub, email: claims.email, role: claims.role },
    getSecret(),
    { ...signOptions, expiresIn },
  );
}

/**
 * @param {{ sub: string }} claims
 */
function signRefreshToken(claims) {
  const expiresIn = process.env.JWT_REFRESH_EXPIRES || '7d';
  return jwt.sign({ sub: claims.sub, typ: 'refresh' }, getSecret(), {
    ...signOptions,
    expiresIn,
  });
}

/**
 * @param {string} token
 */
function verifyAccessToken(token) {
  return jwt.verify(token, getSecret(), signOptions);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  getSecret,
};
