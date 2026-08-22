'use client'

import React, { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import {
  MapPin, Calendar, DollarSign, FileText, Image as ImageIcon,
  Upload, X, ArrowLeft, Loader2, AlertCircle, Check
} from 'lucide-react'
import { tripSchema, type TripInput, SUPPORTED_CURRENCIES } from '@/lib/validations'
import { createTripAction } from '@/lib/actions/tripActions'

interface CreateTripFormProps {
  user: { id: string; name: string; email: string; image?: string | null }
}

export function CreateTripForm({ user }: CreateTripFormProps) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<TripInput>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      currency: 'USD',
      budgetAmount: '',
    },
  })

  const startDate = watch('startDate')

  // ============================================================
  // Cover Image Handling
  // ============================================================
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  const MAX_SIZE = 5 * 1024 * 1024 // 5MB

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null)
    const file = e.target.files?.[0]
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Invalid file type. Use JPEG, PNG, WebP, or GIF.')
      return
    }
    if (file.size > MAX_SIZE) {
      setUploadError('File too large. Maximum size is 5MB.')
      return
    }

    setCoverFile(file)
    const reader = new FileReader()
    reader.onload = () => setCoverPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  function removeCover() {
    setCoverFile(null)
    setCoverPreview(null)
    setUploadError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // ============================================================
  // Form Submit
  // ============================================================
  async function onSubmit(data: TripInput) {
    setServerError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('name', data.name)
      formData.append('startDate', data.startDate)
      formData.append('endDate', data.endDate)
      formData.append('currency', data.currency)
      if (data.description) formData.append('description', data.description)
      if (data.budgetAmount) formData.append('budgetAmount', data.budgetAmount)
      if (coverFile) formData.append('coverImage', coverFile)

      const result = await createTripAction(formData)

      if (result.success) {
        setSuccessMessage('Trip created! Redirecting to builder...')
        setTimeout(() => {
          if (result.data) router.push(`/trips/${result.data.id}/builder`)
        }, 800)
      } else {
        setServerError(result.error?.message ?? 'Failed to create trip.')
      }
    } catch {
      setServerError('An unexpected error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--gt-slate-50)',
      fontFamily: 'var(--font-sans)',
    }}>
      {/* Header */}
      <header style={{
        background: '#fff', borderBottom: '1px solid var(--gt-slate-200)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: 64,
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <Link href="/dashboard" style={{
            display: 'flex', alignItems: 'center', gap: 8,
            textDecoration: 'none', color: 'inherit',
          }}>
            <span style={{ fontSize: '1.5rem' }}>🌍</span>
            <span style={{
              fontWeight: 800, fontSize: '1.25rem',
              color: 'var(--gt-navy-900)', letterSpacing: '-0.03em',
            }}>GlobeTrotter</span>
          </Link>
          <span style={{ color: 'var(--gt-slate-300)' }}>/</span>
          <span style={{ color: 'var(--gt-slate-600)', fontSize: '0.9375rem', fontWeight: 500 }}>
            Create Trip
          </span>
        </div>
      </header>

      {/* Main Form */}
      <main style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px' }}>
        <Link href="/dashboard" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          fontSize: '0.875rem', color: 'var(--gt-slate-500)',
          textDecoration: 'none', marginBottom: 20,
        }}>
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <h1 style={{
          margin: '0 0 8px', fontSize: '1.75rem', fontWeight: 700,
          color: 'var(--gt-navy-900)', letterSpacing: '-0.03em',
        }}>
          ✈️ Create a New Trip
        </h1>
        <p style={{
          margin: '0 0 28px', fontSize: '0.9375rem',
          color: 'var(--gt-slate-500)',
        }}>
          Start planning your next adventure. Fill in the details below.
        </p>

        {/* Alerts */}
        {serverError && (
          <div className="gt-alert gt-alert-error" style={{ marginBottom: 20 }}>
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}
        {successMessage && (
          <div className="gt-alert gt-alert-success" style={{ marginBottom: 20 }}>
            <Check size={16} />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{
            background: '#fff', borderRadius: 12,
            border: '1px solid var(--gt-slate-200)',
            padding: '28px', marginBottom: 20,
          }}>
            {/* Trip Name */}
            <div style={{ marginBottom: 20 }}>
              <label htmlFor="name" className="gt-label">
                Trip Name <span style={{ color: 'var(--gt-red-500)' }}>*</span>
              </label>
              <div className="gt-input-wrapper">
                <span className="gt-input-icon"><MapPin size={16} /></span>
                <input
                  id="name"
                  className={`gt-input has-icon ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. European Adventure 2026"
                  {...register('name')}
                />
              </div>
              {errors.name && (
                <div className="gt-field-error">
                  <AlertCircle size={13} />
                  <span>{errors.name.message}</span>
                </div>
              )}
            </div>

            {/* Date Range */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label htmlFor="startDate" className="gt-label">
                  Start Date <span style={{ color: 'var(--gt-red-500)' }}>*</span>
                </label>
                <div className="gt-input-wrapper">
                  <span className="gt-input-icon"><Calendar size={16} /></span>
                  <input
                    id="startDate"
                    type="date"
                    className={`gt-input has-icon ${errors.startDate ? 'error' : ''}`}
                    {...register('startDate')}
                  />
                </div>
                {errors.startDate && (
                  <div className="gt-field-error">
                    <AlertCircle size={13} />
                    <span>{errors.startDate.message}</span>
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="endDate" className="gt-label">
                  End Date <span style={{ color: 'var(--gt-red-500)' }}>*</span>
                </label>
                <div className="gt-input-wrapper">
                  <span className="gt-input-icon"><Calendar size={16} /></span>
                  <input
                    id="endDate"
                    type="date"
                    className={`gt-input has-icon ${errors.endDate ? 'error' : ''}`}
                    min={startDate || undefined}
                    {...register('endDate')}
                  />
                </div>
                {errors.endDate && (
                  <div className="gt-field-error">
                    <AlertCircle size={13} />
                    <span>{errors.endDate.message}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 20 }}>
              <label htmlFor="description" className="gt-label">Description</label>
              <div className="gt-input-wrapper">
                <textarea
                  id="description"
                  className={`gt-input ${errors.description ? 'error' : ''}`}
                  placeholder="What's this trip about? Any goals or themes?"
                  rows={3}
                  style={{ resize: 'vertical', minHeight: 80 }}
                  {...register('description')}
                />
              </div>
              {errors.description && (
                <div className="gt-field-error">
                  <AlertCircle size={13} />
                  <span>{errors.description.message}</span>
                </div>
              )}
            </div>

            {/* Budget & Currency */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label htmlFor="budgetAmount" className="gt-label">Budget (optional)</label>
                <div className="gt-input-wrapper">
                  <span className="gt-input-icon"><DollarSign size={16} /></span>
                  <input
                    id="budgetAmount"
                    type="number"
                    step="0.01"
                    min="0"
                    className={`gt-input has-icon ${errors.budgetAmount ? 'error' : ''}`}
                    placeholder="0.00"
                    {...register('budgetAmount')}
                  />
                </div>
                {errors.budgetAmount && (
                  <div className="gt-field-error">
                    <AlertCircle size={13} />
                    <span>{errors.budgetAmount.message}</span>
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="currency" className="gt-label">
                  Currency <span style={{ color: 'var(--gt-red-500)' }}>*</span>
                </label>
                <select
                  id="currency"
                  className="gt-input"
                  style={{ cursor: 'pointer' }}
                  {...register('currency')}
                >
                  {SUPPORTED_CURRENCIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {errors.currency && (
                  <div className="gt-field-error">
                    <AlertCircle size={13} />
                    <span>{errors.currency.message}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Cover Photo */}
            <div>
              <label className="gt-label">Cover Photo (optional)</label>
              {coverPreview ? (
                <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden' }}>
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    style={{
                      width: '100%', height: 180, objectFit: 'cover',
                      display: 'block', borderRadius: 12,
                    }}
                  />
                  <div style={{
                    position: 'absolute', top: 8, right: 8,
                    display: 'flex', gap: 6,
                  }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        padding: '6px 12px', borderRadius: 8,
                        background: 'rgba(0,0,0,0.6)', color: '#fff',
                        border: 'none', cursor: 'pointer',
                        fontSize: '0.8125rem', fontFamily: 'inherit',
                        display: 'flex', alignItems: 'center', gap: 4,
                      }}
                    >
                      <Upload size={13} /> Replace
                    </button>
                    <button
                      type="button"
                      onClick={removeCover}
                      style={{
                        padding: '6px 10px', borderRadius: 8,
                        background: 'rgba(220,38,38,0.8)', color: '#fff',
                        border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed var(--gt-slate-200)',
                    borderRadius: 12, padding: '32px 24px',
                    textAlign: 'center', cursor: 'pointer',
                    background: 'var(--gt-slate-50)',
                    transition: 'border-color 0.2s, background 0.2s',
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.borderColor = 'var(--gt-indigo-400)'
                    e.currentTarget.style.background = '#f5f3ff'
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.borderColor = 'var(--gt-slate-200)'
                    e.currentTarget.style.background = 'var(--gt-slate-50)'
                  }}
                >
                  <ImageIcon size={32} style={{ color: 'var(--gt-slate-400)', marginBottom: 8 }} />
                  <div style={{
                    fontSize: '0.9375rem', fontWeight: 500,
                    color: 'var(--gt-navy-900)', marginBottom: 4,
                  }}>
                    Click to upload cover photo
                  </div>
                  <div style={{
                    fontSize: '0.8125rem', color: 'var(--gt-slate-400)',
                  }}>
                    JPEG, PNG, WebP, or GIF • Max 5MB
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleCoverChange}
                style={{ display: 'none' }}
              />
              {uploadError && (
                <div className="gt-field-error" style={{ marginTop: 6 }}>
                  <AlertCircle size={13} />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <Link href="/dashboard" style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              padding: '12px 24px', borderRadius: 'var(--input-radius)',
              background: 'transparent', border: '1.5px solid var(--gt-slate-200)',
              color: 'var(--gt-slate-600)', fontSize: '0.9375rem',
              fontWeight: 600, textDecoration: 'none', fontFamily: 'inherit',
            }}>
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="gt-btn gt-btn-primary"
              style={{ width: 'auto', minWidth: 160 }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
                  Creating...
                </>
              ) : (
                <>
                  <Check size={18} />
                  Create Trip
                </>
              )}
            </button>
          </div>
        </form>
      </main>

      {/* Responsive grid fix */}
      <style>{`
        @media (max-width: 640px) {
          form div[style*="gridTemplateColumns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}
