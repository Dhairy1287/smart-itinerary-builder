import React from 'react'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function Card({ children, className = '', hoverable, padding = 'md', style, ...props }: CardProps) {
  const paddingStyles = {
    none: '0',
    sm: '12px',
    md: '20px',
    lg: '32px'
  }
  
  return (
    <div 
      className={className}
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: hoverable ? 'var(--shadow-sm)' : 'var(--shadow-sm)',
        border: '1px solid var(--gt-slate-200)',
        padding: paddingStyles[padding],
        transition: 'box-shadow 0.2s ease',
        cursor: hoverable ? 'pointer' : 'default',
        ...(hoverable ? { ':hover': { boxShadow: 'var(--shadow-md)' } } : {}),
        ...style
      }}
      {...props}
      onMouseOver={(e) => {
        if (hoverable) {
          e.currentTarget.style.boxShadow = 'var(--shadow-md)'
        }
      }}
      onMouseOut={(e) => {
        if (hoverable) {
          e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
        }
      }}
    >
      {children}
    </div>
  )
}
