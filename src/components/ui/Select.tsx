'use client'

import React, { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  options: SelectOption[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, id, required, className, placeholder, ...props }, ref) => {
    const fieldId = id ?? label.toLowerCase().replace(/\s+/g, '-')

    return (
      <div>
        <label htmlFor={fieldId} className="gt-label">
          {label}
          {required && (
            <span aria-hidden="true" style={{ color: 'var(--gt-red-500)', marginLeft: 2 }}>*</span>
          )}
        </label>
        <div className="gt-input-wrapper" style={{ position: 'relative' }}>
          <select
            ref={ref}
            id={fieldId}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            aria-invalid={!!error}
            className={`gt-select ${error ? 'error' : ''} ${className ?? ''}`}
            {...props}
          >
            {placeholder && <option value="" disabled>{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--gt-slate-400)' }}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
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
Select.displayName = 'Select'
