import React, { forwardRef } from 'react'
import { FormField } from '../auth/FormComponents'
import { AlertCircle } from 'lucide-react'

// Re-export FormField as Input for general use
export const Input = FormField

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  required?: boolean
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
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
          <textarea
            ref={ref}
            id={fieldId}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            aria-invalid={!!error}
            className={`gt-input ${error ? 'error' : ''} ${className ?? ''}`}
            style={{ minHeight: '100px', resize: 'vertical' }}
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
TextArea.displayName = 'TextArea'
