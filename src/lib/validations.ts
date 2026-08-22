/**
 * Trip validation schemas for React Hook Form + Zod
 */
import { z } from 'zod'

const PASSWORD_MIN_LENGTH = 8
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .regex(
    PASSWORD_REGEX,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number'
  )

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required').max(50, 'First name too long'),
    lastName: z.string().min(1, 'Last name is required').max(50, 'Last name too long'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    phone: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^\+?[1-9]\d{6,14}$/.test(val.replace(/[\s\-()]/g, '')),
        'Please enter a valid phone number'
      ),
    city: z.string().optional(),
    country: z.string().optional(),
    additionalInformation: z.string().max(500, 'Additional info too long').optional(),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

// ============================================================
// TRIP SCHEMAS
// ============================================================

export const SUPPORTED_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR', 'SGD',
  'NZD', 'ZAR', 'BRL', 'MXN', 'AED', 'THB', 'MYR', 'IDR', 'KRW', 'TRY',
] as const

export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number]

export const tripSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Trip name is required')
      .max(100, 'Trip name must be 100 characters or fewer'),
    description: z
      .string()
      .max(1000, 'Description must be 1000 characters or fewer')
      .optional()
      .or(z.literal('')),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    currency: z.string().min(1, 'Currency is required'),
    budgetAmount: z
      .string()
      .optional()
      .refine(
        (val) => !val || (!isNaN(parseFloat(val)) && parseFloat(val) >= 0),
        'Budget must be a non-negative number'
      )
      .or(z.literal('')),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true
      return new Date(data.endDate) >= new Date(data.startDate)
    },
    {
      message: 'End date must be on or after the start date',
      path: ['endDate'],
    }
  )

export type TripInput = z.infer<typeof tripSchema>

// ============================================================
// TRIP STOP SCHEMAS
// ============================================================

export const tripStopSchema = z
  .object({
    cityId: z.string().min(1, 'Please select a city'),
    arrivalDate: z.string().min(1, 'Arrival date is required'),
    departureDate: z.string().min(1, 'Departure date is required'),
  })
  .refine(
    (data) => {
      if (!data.arrivalDate || !data.departureDate) return true
      return new Date(data.departureDate) >= new Date(data.arrivalDate)
    },
    {
      message: 'Departure date must be on or after the arrival date',
      path: ['departureDate'],
    }
  )

export type TripStopInput = z.infer<typeof tripStopSchema>

export const reorderSchema = z.object({
  stops: z.array(
    z.object({
      id: z.string().min(1),
      order: z.number().int().min(0),
    })
  ),
})

export type ReorderInput = z.infer<typeof reorderSchema>

// ============================================================
// EXPORTED TYPES
// ============================================================
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
