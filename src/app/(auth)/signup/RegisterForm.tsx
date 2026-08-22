'use client'

import React, { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Phone, MapPin, Globe, User, FileText, Camera, X, Upload } from 'lucide-react'
import { registerSchema, type RegisterInput } from '@/lib/validations'
import { AuthPageShell, AuthPanelContent } from '@/components/auth/AuthPageShell'
import {
  FormField,
  PasswordField,
  SubmitButton,
  AlertMessage,
  AuthHeader,
} from '@/components/auth/FormComponents'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export default function RegisterForm() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [serverError, setServerError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Profile image state
  const [profileImage, setProfileImage] = useState<File | null>(null)
  const [profilePreview, setProfilePreview] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  })

  // ---- Image handling ----
  const handleImageFile = useCallback((file: File | null) => {
    setImageError(null)
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError('Please upload a JPEG, PNG, WebP, or GIF image.')
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Image must be smaller than 5MB.')
      return
    }

    setProfileImage(file)
    const url = URL.createObjectURL(file)
    setProfilePreview(url)
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleImageFile(e.target.files?.[0] ?? null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleImageFile(e.dataTransfer.files?.[0] ?? null)
  }

  const removeImage = () => {
    setProfileImage(null)
    if (profilePreview) {
      URL.revokeObjectURL(profilePreview)
    }
    setProfilePreview(null)
    setImageError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // ---- Form submit ----
  const onSubmit = async (data: RegisterInput) => {
    setServerError(null)
    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('firstName', data.firstName)
      formData.append('lastName', data.lastName)
      formData.append('email', data.email)
      if (data.phone) formData.append('phone', data.phone)
      if (data.city) formData.append('city', data.city)
      if (data.country) formData.append('country', data.country)
      if (data.additionalInformation) formData.append('additionalInformation', data.additionalInformation)
      formData.append('password', data.password)
      formData.append('confirmPassword', data.confirmPassword)
      if (profileImage) formData.append('profileImage', profileImage)

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        setServerError(result.error ?? 'Registration failed. Please try again.')
        return
      }

      // Redirect to login with success message
      router.push('/login?registered=true')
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
          title="Start Your Journey Today"
          subtitle="Create your free account and discover the world's most incredible destinations."
          destinations={[
            { city: 'Bali', country: 'Indonesia', emoji: '🏝️' },
            { city: 'New York', country: 'United States', emoji: '🗽' },
            { city: 'Safari', country: 'Kenya', emoji: '🦁' },
          ]}
        />
      }
    >
      <AuthHeader
        title="Create your account"
        subtitle="Join 50,000+ travelers exploring the world"
      />

      {serverError && (
        <AlertMessage variant="error" message={serverError} id="register-error-msg" />
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-label="Create account form"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {/* ---- Profile Image Upload ---- */}
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--gt-slate-700)', marginBottom: 8 }}>
            Profile Photo <span style={{ color: 'var(--gt-slate-400)', fontWeight: 400 }}>(optional)</span>
          </label>

          <div
            className={`avatar-upload-area ${isDragging ? 'dragging' : ''}`}
            style={isDragging ? { borderColor: 'var(--gt-indigo-400)', background: '#f5f3ff' } : {}}
            onClick={() => !profilePreview && fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={profilePreview ? -1 : 0}
            aria-label="Upload profile photo"
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click() }}
          >
            {profilePreview ? (
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <Image
                  src={profilePreview}
                  alt="Profile preview"
                  width={80}
                  height={80}
                  className="avatar-preview"
                  style={{ objectFit: 'cover' }}
                  unoptimized
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      padding: '4px 10px', borderRadius: 6,
                      background: 'var(--gt-slate-100)', border: '1px solid var(--gt-slate-200)',
                      fontSize: '0.75rem', cursor: 'pointer', color: 'var(--gt-slate-600)',
                    }}
                    aria-label="Replace photo"
                  >
                    <Camera size={12} /> Replace
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeImage() }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      padding: '4px 10px', borderRadius: 6,
                      background: '#fef2f2', border: '1px solid #fecaca',
                      fontSize: '0.75rem', cursor: 'pointer', color: '#991b1b',
                    }}
                    aria-label="Remove photo"
                  >
                    <X size={12} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="avatar-placeholder">
                  <Upload size={28} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--gt-slate-600)', fontWeight: 500 }}>
                    Drop your photo here, or <span style={{ color: 'var(--gt-indigo-500)' }}>browse</span>
                  </p>
                  <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'var(--gt-slate-400)' }}>
                    JPEG, PNG, WebP or GIF · Max 5MB
                  </p>
                </div>
              </>
            )}
          </div>

          {imageError && (
            <div role="alert" className="gt-field-error">
              <span>{imageError}</span>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>

        {/* ---- Name fields ---- */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <FormField
            label="First name"
            id="register-first-name"
            type="text"
            autoComplete="given-name"
            placeholder="Alex"
            icon={<User size={16} />}
            required
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <FormField
            label="Last name"
            id="register-last-name"
            type="text"
            autoComplete="family-name"
            placeholder="Johnson"
            icon={<User size={16} />}
            required
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        {/* ---- Email ---- */}
        <FormField
          label="Email address"
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<Mail size={16} />}
          required
          error={errors.email?.message}
          {...register('email')}
        />

        {/* ---- Phone ---- */}
        <FormField
          label="Phone number"
          id="register-phone"
          type="tel"
          autoComplete="tel"
          placeholder="+1 (555) 000-0000"
          icon={<Phone size={16} />}
          error={errors.phone?.message}
          {...register('phone')}
        />

        {/* ---- City / Country ---- */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <FormField
            label="City"
            id="register-city"
            type="text"
            autoComplete="address-level2"
            placeholder="New York"
            icon={<MapPin size={16} />}
            error={errors.city?.message}
            {...register('city')}
          />
          <FormField
            label="Country"
            id="register-country"
            type="text"
            autoComplete="country-name"
            placeholder="United States"
            icon={<Globe size={16} />}
            error={errors.country?.message}
            {...register('country')}
          />
        </div>

        {/* ---- Additional info ---- */}
        <div>
          <label htmlFor="register-additional" className="gt-label">
            Additional information <span style={{ color: 'var(--gt-slate-400)', fontWeight: 400 }}>(optional)</span>
          </label>
          <div style={{ position: 'relative' }}>
            <span
              aria-hidden="true"
              style={{
                position: 'absolute', left: 14, top: 12,
                color: 'var(--gt-slate-400)', pointerEvents: 'none',
              }}
            >
              <FileText size={16} />
            </span>
            <textarea
              id="register-additional"
              placeholder="Tell us about your travel interests..."
              aria-describedby={errors.additionalInformation ? 'additional-error' : undefined}
              aria-invalid={!!errors.additionalInformation}
              {...register('additionalInformation')}
              style={{
                width: '100%',
                padding: '11px 14px 11px 42px',
                background: 'var(--input-bg)',
                border: `1.5px solid ${errors.additionalInformation ? 'var(--gt-red-500)' : 'var(--input-border)'}`,
                borderRadius: 'var(--input-radius)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.9375rem',
                color: 'var(--input-text)',
                outline: 'none',
                resize: 'vertical',
                minHeight: '80px',
                transition: 'border-color 0.15s, box-shadow 0.15s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--input-border-focus)'
                e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)'
                e.target.style.background = '#fff'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errors.additionalInformation ? 'var(--gt-red-500)' : 'var(--input-border)'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>
          {errors.additionalInformation && (
            <div id="additional-error" role="alert" className="gt-field-error">
              {errors.additionalInformation.message}
            </div>
          )}
        </div>

        {/* ---- Passwords ---- */}
        <PasswordField
          label="Password"
          id="register-password"
          autoComplete="new-password"
          placeholder="Min. 8 chars, uppercase, number"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          label="Confirm password"
          id="register-confirm-password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <SubmitButton loading={isLoading} id="register-submit-btn">
          Create Account
        </SubmitButton>
      </form>

      {/* Login link */}
      <p style={{
        textAlign: 'center',
        margin: '20px 0 0',
        fontSize: '0.9375rem',
        color: 'var(--gt-slate-500)',
      }}>
        Already have an account?{' '}
        <Link
          href="/login"
          id="login-link"
          style={{ color: 'var(--gt-indigo-500)', fontWeight: 600, textDecoration: 'none' }}
        >
          Sign in
        </Link>
      </p>

      <p style={{
        textAlign: 'center',
        marginTop: '16px',
        fontSize: '0.75rem',
        color: 'var(--gt-slate-400)',
        lineHeight: 1.5,
      }}>
        By creating an account, you agree to our{' '}
        <a href="/terms" style={{ color: 'var(--gt-slate-500)' }}>Terms of Service</a>
        {' '}and{' '}
        <a href="/privacy" style={{ color: 'var(--gt-slate-500)' }}>Privacy Policy</a>.
      </p>
    </AuthPageShell>
  )
}
