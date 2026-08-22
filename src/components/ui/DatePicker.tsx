'use client'

import React, { forwardRef } from 'react'
import { AlertCircle, Calendar } from 'lucide-react'

export interface DatePickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ label, error, id, required, className, ...props }, ref) => {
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
            <Calendar size={16} />
          </span>
          <input
            type="date"
            ref={ref}
            id={fieldId}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            aria-invalid={!!error}
            className={`gt-input has-icon ${error ? 'error' : ''} ${className ?? ''}`}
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
DatePicker.displayName = 'DatePicker'
