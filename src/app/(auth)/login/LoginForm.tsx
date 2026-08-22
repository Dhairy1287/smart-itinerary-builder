'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signIn } from 'next-auth/react'
import { Mail } from 'lucide-react'
import { loginSchema, type LoginInput } from '@/lib/validations'
import { AuthPageShell, AuthPanelContent } from '@/components/auth/AuthPageShell'
import {
  FormField,
  PasswordField,
  SubmitButton,
  AlertMessage,
  AuthHeader,
} from '@/components/auth/FormComponents'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard'
  const resetSuccess = searchParams.get('reset') === 'success'

  const [serverError, setServerError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: LoginInput) => {
    setServerError(null)
    setIsLoading(true)

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        // Generic error — never reveal whether email exists
        setServerError('Invalid email or password. Please check your credentials and try again.')
      } else if (result?.ok) {
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      setServerError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthPageShell
      panelContent={
        <AuthPanelContent
          title="Explore the World with Confidence"
          subtitle="Join thousands of travelers planning their dream trips with GlobeTrotter."
        />
      }
    >
      <AuthHeader
        title="Welcome back"
        subtitle="Sign in to continue your journey"
      />

      {/* Success message from password reset */}
      {resetSuccess && (
        <AlertMessage
          variant="success"
          message="Your password has been reset successfully. Please sign in with your new password."
          id="reset-success-msg"
        />
      )}

      {/* Server error */}
      {serverError && (
        <AlertMessage
          variant="error"
          message={serverError}
          id="login-error-msg"
        />
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-label="Sign in form"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <FormField
          label="Email address"
          type="email"
          id="login-email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<Mail size={16} />}
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <PasswordField
            label="Password"
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            error={errors.password?.message}
            {...register('password')}
          />
          <div style={{ textAlign: 'right', marginTop: '6px' }}>
            <Link
              href="/forgot-password"
              id="forgot-password-link"
              style={{
                fontSize: '0.8125rem',
                color: 'var(--gt-indigo-500)',
                textDecoration: 'none',
                fontWeight: 500,
                transition: 'color 0.15s',
              }}
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <SubmitButton
          loading={isLoading}
          id="login-submit-btn"
        >
          Sign In
        </SubmitButton>
      </form>

      {/* Divider */}
      <div className="gt-divider" style={{ margin: '20px 0' }}>or</div>

      {/* Sign up link */}
      <p style={{
        textAlign: 'center',
        margin: 0,
        fontSize: '0.9375rem',
        color: 'var(--gt-slate-500)',
      }}>
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          id="signup-link"
          style={{
            color: 'var(--gt-indigo-500)',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Create account
        </Link>
      </p>

      {/* Terms */}
      <p style={{
        textAlign: 'center',
        marginTop: '20px',
        fontSize: '0.75rem',
        color: 'var(--gt-slate-400)',
        lineHeight: 1.5,
      }}>
        By continuing, you agree to our{' '}
        <a href="/terms" style={{ color: 'var(--gt-slate-500)' }}>Terms of Service</a>
        {' '}and{' '}
        <a href="/privacy" style={{ color: 'var(--gt-slate-500)' }}>Privacy Policy</a>.
      </p>
    </AuthPageShell>
  )
}
