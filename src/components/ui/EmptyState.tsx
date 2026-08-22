import React from 'react'
import Link from 'next/link'
import { Button } from './Button'

export interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  description: string
  action?: {
    label: string
    href?: string
    onClick?: () => void
  }
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
      textAlign: 'center',
      background: '#ffffff',
      borderRadius: '12px',
      border: '1px dashed var(--gt-slate-300)'
    }}>
      <div style={{ 
        width: '64px', 
        height: '64px', 
        borderRadius: '50%', 
        background: 'var(--gt-slate-50)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: 'var(--gt-slate-400)',
        marginBottom: '20px'
      }}>
        {icon}
      </div>
      <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 600, color: 'var(--gt-navy-900)' }}>
        {title}
      </h3>
      <p style={{ margin: '0 0 24px', color: 'var(--gt-slate-500)', maxWidth: '400px' }}>
        {description}
      </p>
      
      {action && (
        action.href ? (
          <Button href={action.href}>{action.label}</Button>
        ) : (
          <Button onClick={action.onClick}>{action.label}</Button>
        )
      )}
    </div>
  )
}
