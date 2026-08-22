import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validations'

// ============================================================
// Login Schema
// ============================================================
describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    const result = loginSchema.safeParse({ email: 'user@test.com', password: 'secret' })
    expect(result.success).toBe(true)
  })

  it('rejects missing email', () => {
    const result = loginSchema.safeParse({ email: '', password: 'secret' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email format', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'secret' })
    expect(result.success).toBe(false)
  })

  it('rejects missing password', () => {
    const result = loginSchema.safeParse({ email: 'user@test.com', password: '' })
    expect(result.success).toBe(false)
  })
})

// ============================================================
// Register Schema
// ============================================================
describe('registerSchema', () => {
  const validData = {
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex@test.com',
    phone: '+1234567890',
    password: 'SecurePass1',
    confirmPassword: 'SecurePass1',
  }

  it('accepts valid registration data', () => {
    const result = registerSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('rejects missing first name', () => {
    const result = registerSchema.safeParse({ ...validData, firstName: '' })
    expect(result.success).toBe(false)
  })

  it('rejects missing last name', () => {
    const result = registerSchema.safeParse({ ...validData, lastName: '' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = registerSchema.safeParse({ ...validData, email: 'bad-email' })
    expect(result.success).toBe(false)
  })

  it('rejects password shorter than 8 chars', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'Short1', confirmPassword: 'Short1' })
    expect(result.success).toBe(false)
  })

  it('rejects password without uppercase letter', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'nouppercase1', confirmPassword: 'nouppercase1' })
    expect(result.success).toBe(false)
  })

  it('rejects password without number', () => {
    const result = registerSchema.safeParse({ ...validData, password: 'NoNumbers', confirmPassword: 'NoNumbers' })
    expect(result.success).toBe(false)
  })

  it('rejects mismatched passwords', () => {
    const result = registerSchema.safeParse({ ...validData, confirmPassword: 'DifferentPass1' })
    expect(result.success).toBe(false)
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors
      expect(errors.confirmPassword).toBeDefined()
    }
  })

  it('rejects invalid phone number', () => {
    const result = registerSchema.safeParse({ ...validData, phone: 'not-a-phone' })
    expect(result.success).toBe(false)
  })

  it('accepts optional fields as undefined', () => {
    const { phone, ...withoutPhone } = validData
    const result = registerSchema.safeParse(withoutPhone)
    expect(result.success).toBe(true)
    void phone
  })
})

// ============================================================
// Forgot Password Schema
// ============================================================
describe('forgotPasswordSchema', () => {
  it('accepts valid email', () => {
    const result = forgotPasswordSchema.safeParse({ email: 'user@test.com' })
    expect(result.success).toBe(true)
  })

  it('rejects empty email', () => {
    const result = forgotPasswordSchema.safeParse({ email: '' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email format', () => {
    const result = forgotPasswordSchema.safeParse({ email: 'notanemail' })
    expect(result.success).toBe(false)
  })
})

// ============================================================
// Reset Password Schema
// ============================================================
describe('resetPasswordSchema', () => {
  const validData = {
    token: 'abc123token',
    password: 'NewSecure1',
    confirmPassword: 'NewSecure1',
  }

  it('accepts valid reset data', () => {
    const result = resetPasswordSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('rejects missing token', () => {
    const result = resetPasswordSchema.safeParse({ ...validData, token: '' })
    expect(result.success).toBe(false)
  })

  it('rejects weak password', () => {
    const result = resetPasswordSchema.safeParse({ ...validData, password: 'weak', confirmPassword: 'weak' })
    expect(result.success).toBe(false)
  })

  it('rejects mismatched passwords', () => {
    const result = resetPasswordSchema.safeParse({ ...validData, confirmPassword: 'WrongPass1' })
    expect(result.success).toBe(false)
  })

  it('rejects missing confirm password', () => {
    const result = resetPasswordSchema.safeParse({ ...validData, confirmPassword: '' })
    expect(result.success).toBe(false)
  })
})
