import React from 'react'

export interface BadgeProps {
  variant?: 'draft' | 'planning' | 'active' | 'completed' | 'cancelled' | 'info' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md'
  children: React.ReactNode
  className?: string
}

const variantStyles = {
  draft: { bg: 'var(--gt-slate-100)', color: 'var(--gt-slate-700)', border: 'var(--gt-slate-200)' },
  planning: { bg: '#e0e7ff', color: '#3730a3', border: '#c7d2fe' },
  active: { bg: '#d1fae5', color: '#065f46', border: '#a7f3d0' },
  completed: { bg: '#dbeafe', color: '#1e40af', border: '#bfdbfe' },
  cancelled: { bg: '#fee2e2', color: '#991b1b', border: '#fecaca' },
  info: { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
  success: { bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' },
  warning: { bg: '#fffbeb', color: '#92400e', border: '#fde68a' },
  danger: { bg: '#fef2f2', color: '#991b1b', border: '#fecaca' }
}

export function Badge({ variant = 'info', size = 'md', children, className = '' }: BadgeProps) {
  const styles = variantStyles[variant] || variantStyles.info
  const sizeStyles = size === 'sm' 
    ? { padding: '2px 8px', fontSize: '0.75rem' } 
    : { padding: '4px 12px', fontSize: '0.8125rem' }

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '9999px',
        fontWeight: 500,
        backgroundColor: styles.bg,
        color: styles.color,
        border: `1px solid ${styles.border}`,
        ...sizeStyles
      }}
    >
      {children}
    </span>
  )
}
