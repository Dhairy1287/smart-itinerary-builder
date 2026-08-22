import crypto from 'crypto'

/**
 * Generate a cryptographically secure reset token.
 * Returns both the raw token (to send to user) and the hash (to store in DB).
 *
 * SECURITY:
 * - Raw token is NEVER stored in the database
 * - Only the SHA-256 hash is persisted
 * - Token is 32 bytes = 256 bits of entropy (unpredictable, non-sequential)
 */
export function generateResetToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashToken(rawToken)
  return { rawToken, tokenHash }
}

/**
 * Hash a raw token using SHA-256.
 * Used to look up the token in the database without storing it plaintext.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

/**
 * Calculate expiration time for a reset token.
 * Default: 1 hour from now.
 */
export function getTokenExpiry(hours = 1): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000)
}
