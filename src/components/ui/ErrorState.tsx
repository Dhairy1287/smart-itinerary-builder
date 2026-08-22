import React from 'react'
import { AlertCircle } from 'lucide-react'
import { Button } from './Button'

export interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
      textAlign: 'center',
      background: '#fef2f2',
      borderRadius: '12px',
      border: '1px solid #fecaca'
    }}>
      <AlertCircle size={48} color="#dc2626" style={{ marginBottom: '16px' }} />
      <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 600, color: '#991b1b' }}>
        {title}
      </h3>
      <p style={{ margin: '0 0 24px', color: '#b91c1c', maxWidth: '400px' }}>
        {message}
      </p>
      
      {onRetry && (
        <Button variant="danger" onClick={onRetry}>Try Again</Button>
      )}
    </div>
  )
}
