'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validations'
import { AuthPageShell, AuthPanelContent } from '@/components/auth/AuthPageShell'
import {
  FormField,
  SubmitButton,
  AlertMessage,
  AuthHeader,
} from '@/components/auth/FormComponents'

type PageState = 'idle' | 'loading' | 'success' | 'error'

export default function ForgotPasswordForm() {
  const [pageState, setPageState] = useState<PageState>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: ForgotPasswordInput) => {
    setPageState('loading')
    setErrorMessage(null)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email }),
      })

      const result = await response.json()

      if (!response.ok && response.status !== 200) {
        setErrorMessage(result.error ?? 'An unexpected error occurred. Please try again.')
        setPageState('error')
        return
      }

      // Always show generic success — anti-enumeration
      setPageState('success')
    } catch {
      setErrorMessage('An unexpected error occurred. Please check your connection and try again.')
      setPageState('error')
    }
  }

  return (
    <AuthPageShell
      panelContent={
        <AuthPanelContent
          title="No Worries, We've Got You"
          subtitle="Password reset is quick and secure. You'll be back to exploring in no time."
          destinations={[
            { city: 'Machu Picchu', country: 'Peru', emoji: '🏔️' },
            { city: 'Amsterdam', country: 'Netherlands', emoji: '🚲' },
            { city: 'Dubai', country: 'UAE', emoji: '🏙️' },
          ]}
        />
      }
    >
      {pageState === 'success' ? (
        /* ---- Success state ---- */
        <div
          aria-live="polite"
          aria-atomic="true"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '16px', padding: '8px 0' }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 4,
            }}
          >
            <CheckCircle2 size={36} color="#059669" />
          </div>

          <div>
            <h1 style={{ margin: '0 0 8px', fontSize: '1.5rem', fontWeight: 700, color: 'var(--gt-navy-900)', letterSpacing: '-0.02em' }}>
              Check your inbox
            </h1>
            <p style={{ margin: 0, color: 'var(--gt-slate-500)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
              If an account exists for{' '}
              <strong style={{ color: 'var(--gt-navy-900)' }}>{getValues('email')}</strong>,
              a password reset link has been sent.
            </p>
          </div>

          <div
            style={{
              background: 'var(--gt-slate-50)',
              border: '1px solid var(--gt-slate-200)',
              borderRadius: 10,
              padding: '14px 16px',
              width: '100%',
              textAlign: 'left',
              fontSize: '0.875rem',
              color: 'var(--gt-slate-600)',
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: 'var(--gt-slate-700)' }}>Didn&apos;t receive it?</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>
              <li>Check your spam or junk folder</li>
              <li>The link expires in <strong>1 hour</strong></li>
              <li>
                <button
                  type="button"
                  onClick={() => setPageState('idle')}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--gt-indigo-500)', fontWeight: 600,
                    padding: 0, fontSize: 'inherit',
                  }}
                >
                  Try a different email address
                </button>
              </li>
            </ul>
          </div>

          <Link
            href="/login"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              color: 'var(--gt-indigo-500)', fontWeight: 600, textDecoration: 'none',
              fontSize: '0.9375rem', marginTop: 4,
            }}
          >
            <ArrowLeft size={16} />
            Back to Sign In
          </Link>
        </div>
      ) : (
        /* ---- Form state ---- */
        <>
          <AuthHeader
            title="Forgot your password?"
            subtitle="Enter your email address and we'll send you a link to reset your password."
          />

          {pageState === 'error' && errorMessage && (
            <AlertMessage variant="error" message={errorMessage} id="forgot-error-msg" />
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-label="Forgot password form"
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <FormField
              label="Email address"
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              icon={<Mail size={16} />}
              required
              error={errors.email?.message}
              {...register('email')}
            />

            <p style={{
              margin: 0,
              fontSize: '0.8125rem',
              color: 'var(--gt-slate-500)',
              lineHeight: 1.5,
              background: 'var(--gt-slate-50)',
              border: '1px solid var(--gt-slate-200)',
              borderRadius: 8,
              padding: '10px 12px',
            }}>
              🔒 For your security, we&apos;ll send a password reset link only if this email is associated with a GlobeTrotter account.
            </p>

            <SubmitButton
              loading={pageState === 'loading'}
              id="forgot-submit-btn"
            >
              Send Reset Link
            </SubmitButton>
          </form>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <Link
              href="/login"
              id="back-to-login-link"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                color: 'var(--gt-slate-500)', textDecoration: 'none',
                fontSize: '0.9375rem',
                transition: 'color 0.15s',
              }}
            >
              <ArrowLeft size={16} />
              Back to Sign In
            </Link>
          </div>
        </>
      )}
    </AuthPageShell>
  )
}
