/**
 * Placeholder for transactional email (verification).
 * Replace with SendGrid, SES, etc. in production.
 *
 * @param {{ toEmail: string; userId: string; verificationToken: string | null }} params
 */
async function sendVerificationEmailPlaceholder({ toEmail, userId, verificationToken }) {
  // Intentionally simple: no external I/O in MVP stub.
  // eslint-disable-next-line no-console
  console.info('[email:placeholder] Verification email', {
    toEmail,
    userId,
    hasToken: Boolean(verificationToken),
  });
}

module.exports = { sendVerificationEmailPlaceholder };
