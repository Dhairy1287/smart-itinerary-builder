'use client'

import React from 'react'
import Link from 'next/link'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
  href?: string
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, disabled, fullWidth, children, className, href, ...props }, ref) => {
    const baseClass = 'gt-btn'
    const variantClass = variant === 'secondary' ? 'gt-btn-secondary' : variant === 'ghost' ? 'gt-btn-ghost' : variant === 'danger' ? 'gt-btn-danger' : 'gt-btn-primary'
    const sizeStyle = size === 'sm' ? { padding: '8px 16px', fontSize: '0.875rem' } : size === 'lg' ? { padding: '16px 32px', fontSize: '1rem' } : {}
    const widthStyle = fullWidth ? { width: '100%' } : {}
    
    const combinedClasses = `${baseClass} ${variantClass} ${className || ''}`

    if (href) {
      return (
        <Link href={href} className={combinedClasses} style={{ ...sizeStyle, ...widthStyle, display: 'inline-flex', textDecoration: 'none' }}>
          {loading ? <span className="gt-spinner" aria-hidden="true" /> : children}
        </Link>
      )
    }

    return (
      <button
        ref={ref}
        disabled={loading || disabled}
        className={combinedClasses}
        style={{ ...sizeStyle, ...widthStyle }}
        {...props}
      >
        {loading && <span className="gt-spinner" aria-hidden="true" />}
        {!loading && children}
      </button>
    )
  }
)
Button.displayName = 'Button'
