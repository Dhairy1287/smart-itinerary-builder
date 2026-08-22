import { hashPassword, verifyPassword } from '../password'
import { generateResetToken, hashToken, getTokenExpiry } from '../tokens'

// ============================================================
// Password Tests
// ============================================================
describe('Password utilities', () => {
  describe('hashPassword', () => {
    it('returns a hashed string different from plaintext', async () => {
      const password = 'TestPassword1'
      const hash = await hashPassword(password)
      expect(hash).not.toBe(password)
      expect(hash.length).toBeGreaterThan(20)
    })

    it('generates different hashes for the same password (salt)', async () => {
      const password = 'TestPassword1'
      const hash1 = await hashPassword(password)
      const hash2 = await hashPassword(password)
      expect(hash1).not.toBe(hash2)
    })
  })

  describe('verifyPassword', () => {
    it('returns true for correct password', async () => {
      const password = 'TestPassword1'
      const hash = await hashPassword(password)
      const result = await verifyPassword(password, hash)
      expect(result).toBe(true)
    })

    it('returns false for incorrect password', async () => {
      const password = 'TestPassword1'
      const hash = await hashPassword(password)
      const result = await verifyPassword('WrongPassword1', hash)
      expect(result).toBe(false)
    })

    it('returns false for empty string', async () => {
      const hash = await hashPassword('TestPassword1')
      const result = await verifyPassword('', hash)
      expect(result).toBe(false)
    })
  })
})

// ============================================================
// Token Tests
// ============================================================
describe('Token utilities', () => {
  describe('generateResetToken', () => {
    it('returns both rawToken and tokenHash', () => {
      const { rawToken, tokenHash } = generateResetToken()
      expect(rawToken).toBeDefined()
      expect(tokenHash).toBeDefined()
    })

    it('rawToken and tokenHash are different', () => {
      const { rawToken, tokenHash } = generateResetToken()
      expect(rawToken).not.toBe(tokenHash)
    })

    it('generates unique tokens each call', () => {
      const { rawToken: t1 } = generateResetToken()
      const { rawToken: t2 } = generateResetToken()
      expect(t1).not.toBe(t2)
    })

    it('rawToken is 64 chars (32 bytes hex)', () => {
      const { rawToken } = generateResetToken()
      expect(rawToken).toHaveLength(64)
    })

    it('token does not contain user data', () => {
      const { rawToken } = generateResetToken()
      expect(rawToken).not.toContain('@')
      expect(rawToken).not.toContain('user')
    })

    it('tokenHash is deterministic from rawToken', () => {
      const { rawToken, tokenHash } = generateResetToken()
      const reHashed = hashToken(rawToken)
      expect(reHashed).toBe(tokenHash)
    })
  })

  describe('hashToken', () => {
    it('produces consistent output for same input', () => {
      const token = 'abc123def456'
      expect(hashToken(token)).toBe(hashToken(token))
    })

    it('produces different output for different input', () => {
      expect(hashToken('token1')).not.toBe(hashToken('token2'))
    })

    it('returns a 64-char SHA-256 hex string', () => {
      const hash = hashToken('some-token')
      expect(hash).toHaveLength(64)
      expect(hash).toMatch(/^[a-f0-9]+$/)
    })
  })

  describe('getTokenExpiry', () => {
    it('returns a Date in the future', () => {
      const expiry = getTokenExpiry(1)
      expect(expiry.getTime()).toBeGreaterThan(Date.now())
    })

    it('defaults to approximately 1 hour', () => {
      const before = Date.now()
      const expiry = getTokenExpiry(1)
      const after = Date.now()
      const oneHourMs = 60 * 60 * 1000
      expect(expiry.getTime()).toBeGreaterThanOrEqual(before + oneHourMs - 100)
      expect(expiry.getTime()).toBeLessThanOrEqual(after + oneHourMs + 100)
    })

    it('respects custom hours', () => {
      const expiry = getTokenExpiry(24)
      const twentyFourHoursMs = 24 * 60 * 60 * 1000
      const delta = expiry.getTime() - Date.now()
      expect(delta).toBeGreaterThan(twentyFourHoursMs - 1000)
      expect(delta).toBeLessThan(twentyFourHoursMs + 1000)
    })
  })
})
