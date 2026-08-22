'use client'

import React, { forwardRef, useState } from 'react'
import { Eye, EyeOff, AlertCircle } from 'lucide-react'

// ============================================================
// FormField
// ============================================================
interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  icon?: React.ReactNode
  required?: boolean
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, icon, id, required, className, ...props }, ref) => {
    const fieldId = id ?? label.toLowerCase().replace(/\s+/g, '-')

    return (
      <div>
        <label htmlFor={fieldId} className="gt-label">
          {label}
          {required && (
            <span aria-hidden="true" style={{ color: 'var(--gt-red-500)', marginLeft: 2 }}>*</span>
          )}
        </label>
        <div className="gt-input-wrapper">
          {icon && (
            <span className="gt-input-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={fieldId}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            aria-invalid={!!error}
            className={`gt-input ${icon ? 'has-icon' : ''} ${error ? 'error' : ''} ${className ?? ''}`}
            {...props}
          />
        </div>
        {error && (
          <div id={`${fieldId}-error`} role="alert" className="gt-field-error">
            <AlertCircle size={13} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>
    )
  }
)
FormField.displayName = 'FormField'

// ============================================================
// PasswordField
// ============================================================
interface PasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  required?: boolean
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ label, error, id, required, ...props }, ref) => {
    const [visible, setVisible] = useState(false)
    const fieldId = id ?? label.toLowerCase().replace(/\s+/g, '-')

    return (
      <div>
        <label htmlFor={fieldId} className="gt-label">
          {label}
          {required && (
            <span aria-hidden="true" style={{ color: 'var(--gt-red-500)', marginLeft: 2 }}>*</span>
          )}
        </label>
        <div className="gt-input-wrapper">
          <span className="gt-input-icon" aria-hidden="true">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </span>
          <input
            ref={ref}
            id={fieldId}
            type={visible ? 'text' : 'password'}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            aria-invalid={!!error}
            className={`gt-input has-icon ${error ? 'error' : ''}`}
            style={{ paddingRight: '44px' }}
            {...props}
          />
          <span className="gt-input-suffix">
            <button
              type="button"
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible((v) => !v)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                color: 'var(--gt-slate-400)',
                display: 'flex',
                alignItems: 'center',
                borderRadius: '4px',
                transition: 'color 0.15s',
              }}
              onMouseOver={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--gt-indigo-500)'
              }}
              onMouseOut={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--gt-slate-400)'
              }}
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </div>
        {error && (
          <div id={`${fieldId}-error`} role="alert" className="gt-field-error">
            <AlertCircle size={13} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>
    )
  }
)
PasswordField.displayName = 'PasswordField'

// ============================================================
// SubmitButton
// ============================================================
interface SubmitButtonProps {
  loading?: boolean
  children: React.ReactNode
  id?: string
  disabled?: boolean
}

export function SubmitButton({ loading, children, id, disabled }: SubmitButtonProps) {
  return (
    <button
      id={id}
      type="submit"
      disabled={loading || disabled}
      className="gt-btn gt-btn-primary"
      style={{ marginTop: '4px' }}
    >
      {loading ? (
        <>
          <span className="gt-spinner" aria-hidden="true" />
          <span>Please wait...</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}

// ============================================================
// AlertMessage
// ============================================================
type AlertVariant = 'error' | 'success' | 'info'

interface AlertMessageProps {
  variant: AlertVariant
  message: string
  id?: string
}

const alertIcons: Record<AlertVariant, React.ReactNode> = {
  error: (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  success: (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  info: (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
}

export function AlertMessage({ variant, message, id }: AlertMessageProps) {
  return (
    <div
      id={id}
      role="alert"
      aria-live="polite"
      className={`gt-alert gt-alert-${variant}`}
    >
      <span style={{ flexShrink: 0, marginTop: '1px' }}>{alertIcons[variant]}</span>
      <span>{message}</span>
    </div>
  )
}

// ============================================================
// AuthHeader (logo + title for the form panel)
// ============================================================
export function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      {/* Mobile-only logo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '20px',
        }}
        aria-hidden="true"
      >
        <span style={{ fontSize: '1.5rem' }}>🌍</span>
        <span style={{
          fontWeight: 800,
          fontSize: '1.25rem',
          color: 'var(--gt-navy-900)',
          letterSpacing: '-0.03em',
        }}>
          GlobeTrotter
        </span>
      </div>
      <h1 style={{
        margin: '0 0 6px',
        fontSize: '1.625rem',
        fontWeight: 700,
        color: 'var(--gt-navy-900)',
        letterSpacing: '-0.03em',
        lineHeight: 1.2,
      }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{
          margin: 0,
          fontSize: '0.9375rem',
          color: 'var(--gt-slate-500)',
          lineHeight: 1.5,
        }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
