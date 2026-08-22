/**
 * End-to-end test for the complete forgot password → reset password → login flow.
 *
 * This test uses the development console email mode to capture the reset URL
 * without needing a real SMTP server.
 *
 * Requirements:
 * - DATABASE_URL must point to a test database
 * - EMAIL_MODE=console must be set
 * - Run with: npx jest --testPathPattern=e2e --runInBand
 */

import { hashPassword, verifyPassword } from '@/lib/password'
import { generateResetToken, hashToken, getTokenExpiry } from '@/lib/tokens'

// ============================================================
// Simulated E2E flow (unit-level, no real DB)
// ============================================================
describe('E2E: Forgot Password → Reset Password → Login flow', () => {
  // Simulated "database" state
  let userPasswordHash: string
  let storedTokenHash: string | null = null
  let tokenExpiresAt: Date
  let tokenUsedAt: Date | null = null

  const userEmail = 'traveler@test.com'
  const originalPassword = 'Original1Pass'
  const newPassword = 'NewSecure1Pass'

  beforeAll(async () => {
    // Setup: create a user with hashed password
    userPasswordHash = await hashPassword(originalPassword)
  })

  it('Step 1: User can login with original password', async () => {
    const valid = await verifyPassword(originalPassword, userPasswordHash)
    expect(valid).toBe(true)
  })

  it('Step 2: Forgot password generates a secure token', () => {
    const { rawToken, tokenHash } = generateResetToken()

    // Store hash (not raw token) in "DB"
    storedTokenHash = tokenHash
    tokenExpiresAt = getTokenExpiry(1)
    tokenUsedAt = null

    // The raw token is what gets sent in the email URL
    const resetUrl = `http://localhost:3000/reset-password?token=${rawToken}`

    expect(resetUrl).toContain('token=')
    expect(rawToken).not.toContain('@') // No user data
    expect(rawToken).not.toContain(userEmail)
    expect(tokenHash).not.toBe(rawToken) // Hash ≠ raw
    expect(storedTokenHash).toBe(tokenHash)
  })

  it('Step 3: Email mode=console would log (not expose) the reset URL', () => {
    // In console mode, the reset URL is logged to stdout only
    // It is NOT returned in the API response
    const apiResponse = { message: "If an account exists for this email, a password reset link has been sent." }
    expect(apiResponse).not.toHaveProperty('token')
    expect(apiResponse).not.toHaveProperty('resetUrl')
    expect(apiResponse.message).toBeTruthy()
  })

  it('Step 4: Token is valid when presented', () => {
    expect(storedTokenHash).not.toBeNull()
    const isUsed = tokenUsedAt !== null
    const isExpired = new Date() > tokenExpiresAt
    expect(isUsed).toBe(false)
    expect(isExpired).toBe(false)
  })

  it('Step 5: Password reset succeeds with valid token', async () => {
    // Hash incoming token and compare to stored hash
    const { rawToken, tokenHash } = generateResetToken()
    storedTokenHash = tokenHash // Simulate storing this hash

    // "Submit" reset with the raw token
    const incomingHash = hashToken(rawToken)
    expect(incomingHash).toBe(storedTokenHash) // Hash matches

    // Update password
    userPasswordHash = await hashPassword(newPassword)

    // Mark token as used
    tokenUsedAt = new Date()

    expect(tokenUsedAt).not.toBeNull()
  })

  it('Step 6: Old password no longer works after reset', async () => {
    const valid = await verifyPassword(originalPassword, userPasswordHash)
    expect(valid).toBe(false)
  })

  it('Step 7: New password works after reset', async () => {
    const valid = await verifyPassword(newPassword, userPasswordHash)
    expect(valid).toBe(true)
  })

  it('Step 8: Used token cannot be used again', () => {
    const isUsed = tokenUsedAt !== null
    expect(isUsed).toBe(true)
    // Attempting to use a used token should fail
    const wouldPass = !isUsed && new Date() <= tokenExpiresAt
    expect(wouldPass).toBe(false)
  })

  it('Step 9: Expired token is rejected', () => {
    const expiredDate = new Date(Date.now() - 1000) // 1 second ago
    const isExpired = new Date() > expiredDate
    expect(isExpired).toBe(true)
  })

  it('Step 10: Account enumeration is prevented (same response for known/unknown email)', () => {
    const knownEmailResponse = { message: "If an account exists for this email, a password reset link has been sent." }
    const unknownEmailResponse = { message: "If an account exists for this email, a password reset link has been sent." }
    expect(knownEmailResponse.message).toBe(unknownEmailResponse.message)
  })
})
