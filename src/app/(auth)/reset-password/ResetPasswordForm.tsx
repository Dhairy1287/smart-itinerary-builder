'use client'

import React, { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CheckCircle2, AlertTriangle, Clock, ShieldX } from 'lucide-react'
import { z } from 'zod'
import { passwordSchema } from '@/lib/validations'
import { AuthPageShell, AuthPanelContent } from '@/components/auth/AuthPageShell'
import {
  PasswordField,
  SubmitButton,
  AuthHeader,
} from '@/components/auth/FormComponents'

// Client-side schema (no token field — token comes from URL)
const clientResetSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type ClientResetInput = z.infer<typeof clientResetSchema>

type TokenState = 'loading' | 'valid' | 'invalid' | 'expired' | 'used' | 'missing'
type FormState = 'idle' | 'loading' | 'success' | 'error'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawToken = searchParams.get('token')

  const [tokenState, setTokenState] = useState<TokenState>('loading')
  const [formState, setFormState] = useState<FormState>('idle')
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientResetInput>({
    resolver: zodResolver(clientResetSchema),
    mode: 'onBlur',
  })

  // Validate token on mount
  useEffect(() => {
    if (!rawToken) {
      setTokenState('missing')
      return
    }

    const validateToken = async () => {
      try {
        const res = await fetch(`/api/auth/validate-reset-token?token=${encodeURIComponent(rawToken)}`)
        const data = await res.json()

        if (data.valid) {
          setTokenState('valid')
        } else {
          switch (data.error) {
            case 'TOKEN_EXPIRED':
              setTokenState('expired')
              break
            case 'TOKEN_USED':
              setTokenState('used')
              break
            default:
              setTokenState('invalid')
          }
        }
      } catch {
        setTokenState('invalid')
      }
    }

    validateToken()
  }, [rawToken])

  const onSubmit = async (data: ClientResetInput) => {
    if (!rawToken) return
    setFormState('loading')
    setServerError(null)

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: rawToken,
          password: data.password,
          confirmPassword: data.confirmPassword,
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        // Handle token state changes that happened between page load and submit
        if (result.error === 'TOKEN_EXPIRED') {
          setTokenState('expired')
          return
        }
        if (result.error === 'TOKEN_USED') {
          setTokenState('used')
          return
        }
        if (result.error === 'INVALID_TOKEN') {
          setTokenState('invalid')
          return
        }
        setServerError(result.message ?? 'Failed to reset password. Please try again.')
        setFormState('error')
        return
      }

      setFormState('success')
      // Redirect after brief success display
      setTimeout(() => {
        router.push('/login?reset=success')
      }, 2500)
    } catch {
      setServerError('An unexpected error occurred. Please try again.')
      setFormState('error')
    } finally {
      if (formState !== 'success') setFormState('idle')
    }
  }

  // ---- Token loading state ----
  if (tokenState === 'loading') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '24px 0', textAlign: 'center' }}>
        <div
          style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'var(--gt-slate-100)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span className="gt-spinner" style={{ borderColor: 'rgba(99,102,241,0.2)', borderTopColor: 'var(--gt-indigo-500)' }} aria-hidden="true" />
        </div>
        <p style={{ margin: 0, color: 'var(--gt-slate-500)', fontSize: '0.9375rem' }} aria-live="polite" aria-label="Validating reset link, please wait">
          Validating your reset link...
        </p>
      </div>
    )
  }

  // ---- Invalid / missing token state ----
  if (tokenState === 'invalid' || tokenState === 'missing') {
    return (
      <InvalidTokenState
        icon={<ShieldX size={36} color="#dc2626" />}
        iconBg="linear-gradient(135deg, #fee2e2, #fecaca)"
        title="Invalid Reset Link"
        message="This password reset link is invalid or doesn't exist. Please request a new one."
      />
    )
  }

  // ---- Expired token state ----
  if (tokenState === 'expired') {
    return (
      <InvalidTokenState
        icon={<Clock size={36} color="#d97706" />}
        iconBg="linear-gradient(135deg, #fef3c7, #fde68a)"
        title="Link Expired"
        message="This reset link has expired. Password reset links are valid for 1 hour. Please request a new one."
      />
    )
  }

  // ---- Already used token state ----
  if (tokenState === 'used') {
    return (
      <InvalidTokenState
        icon={<AlertTriangle size={36} color="#d97706" />}
        iconBg="linear-gradient(135deg, #fef3c7, #fde68a)"
        title="Link Already Used"
        message="This reset link has already been used. If you need to change your password again, please request a new reset link."
      />
    )
  }

  // ---- Success state ----
  if (formState === 'success') {
    return (
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '8px 0' }}
      >
        <div
          style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 4,
          }}
        >
          <CheckCircle2 size={36} color="#059669" />
        </div>
        <div>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 700, color: 'var(--gt-navy-900)', letterSpacing: '-0.02em' }}>
            Password Reset!
          </h1>
          <p style={{ margin: 0, color: 'var(--gt-slate-500)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
            Your password has been updated successfully. Redirecting you to sign in...
          </p>
        </div>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 16px', borderRadius: 8,
            background: '#f0fdf4', border: '1px solid #bbf7d0',
            fontSize: '0.875rem', color: '#166534',
          }}
        >
          <span className="gt-spinner" style={{ borderColor: 'rgba(5,150,105,0.2)', borderTopColor: '#059669', width: 14, height: 14 }} aria-hidden="true" />
          Redirecting to sign in...
        </div>
        <Link
          href="/login"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--gt-indigo-500)', fontWeight: 600, textDecoration: 'none',
            fontSize: '0.9375rem',
          }}
        >
          <ArrowLeft size={16} />
          Go to Sign In now
        </Link>
      </div>
    )
  }

  // ---- Form (valid token) ----
  return (
    <>
      <AuthHeader
        title="Set new password"
        subtitle="Choose a strong password for your GlobeTrotter account."
      />

      {formState === 'error' && serverError && (
        <div role="alert" aria-live="polite" style={{
          display: 'flex', alignItems: 'flex-start', gap: 10,
          padding: '12px 14px', borderRadius: 8,
          background: '#fef2f2', border: '1px solid #fecaca',
          color: '#991b1b', fontSize: '0.875rem', marginBottom: 16,
        }}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-label="Reset password form"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <PasswordField
          label="New password"
          id="reset-password"
          autoComplete="new-password"
          placeholder="Min. 8 chars, uppercase, number"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          label="Confirm new password"
          id="reset-confirm-password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {/* Password requirements */}
        <div style={{
          background: 'var(--gt-slate-50)', border: '1px solid var(--gt-slate-200)',
          borderRadius: 8, padding: '12px 14px',
          fontSize: '0.8125rem', color: 'var(--gt-slate-600)',
        }}>
          <strong style={{ color: 'var(--gt-slate-700)', display: 'block', marginBottom: 6 }}>
            Password requirements:
          </strong>
          <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
            <li>At least 8 characters long</li>
            <li>One uppercase letter (A–Z)</li>
            <li>One lowercase letter (a–z)</li>
            <li>One number (0–9)</li>
          </ul>
        </div>

        <SubmitButton
          loading={formState === 'loading'}
          id="reset-submit-btn"
        >
          Reset Password
        </SubmitButton>
      </form>

      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <Link
          href="/login"
          id="reset-back-to-login"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--gt-slate-500)', textDecoration: 'none', fontSize: '0.9375rem',
          }}
        >
          <ArrowLeft size={16} />
          Back to Sign In
        </Link>
      </div>
    </>
  )
}

// ---- Reusable invalid token display ----
function InvalidTokenState({
  icon,
  iconBg,
  title,
  message,
}: {
  icon: React.ReactNode
  iconBg: string
  title: string
  message: string
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '8px 0' }}
    >
      <div
        style={{
          width: 72, height: 72, borderRadius: '50%',
          background: iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 4,
        }}
      >
        {icon}
      </div>
      <div>
        <h1 style={{ margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 700, color: 'var(--gt-navy-900)', letterSpacing: '-0.02em' }}>
          {title}
        </h1>
        <p style={{ margin: 0, color: 'var(--gt-slate-500)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
          {message}
        </p>
      </div>

      <Link
        href="/forgot-password"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '100%', maxWidth: 340,
          padding: '12px 24px', borderRadius: 10,
          background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
          color: '#ffffff', fontWeight: 600, textDecoration: 'none',
          fontSize: '0.9375rem',
          boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
          transition: 'opacity 0.2s',
        }}
      >
        Request New Reset Link
      </Link>

      <Link
        href="/login"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          color: 'var(--gt-slate-500)', textDecoration: 'none', fontSize: '0.9375rem',
        }}
      >
        <ArrowLeft size={16} />
        Back to Sign In
      </Link>
    </div>
  )
}

export default function ResetPasswordForm() {
  return (
    <AuthPageShell
      panelContent={
        <AuthPanelContent
          title="Secure Password Reset"
          subtitle="Your account security is our top priority. Reset your password safely."
          destinations={[
            { city: 'Maldives', country: 'Indian Ocean', emoji: '🏖️' },
            { city: 'Prague', country: 'Czech Republic', emoji: '🏰' },
            { city: 'Kyoto', country: 'Japan', emoji: '🌸' },
          ]}
        />
      }
    >
      <Suspense fallback={
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--gt-slate-500)' }}>
          Loading...
        </div>
      }>
        <ResetPasswordContent />
      </Suspense>
    </AuthPageShell>
  )
}
