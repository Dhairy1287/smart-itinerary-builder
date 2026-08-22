import React from 'react'

export interface SkeletonProps {
  variant?: 'text' | 'card' | 'circle' | 'image'
  width?: string | number
  height?: string | number
  count?: number
  className?: string
}

export function Skeleton({ variant = 'text', width, height, count = 1, className = '' }: SkeletonProps) {
  const elements = Array.from({ length: count }, (_, i) => i)
  
  const getStyles = () => {
    let baseStyles: React.CSSProperties = {
      display: 'block'
    }
    
    if (variant === 'text') {
      baseStyles.height = height || '1em'
      baseStyles.width = width || '100%'
      baseStyles.borderRadius = '4px'
      baseStyles.marginBottom = '0.5em'
    } else if (variant === 'circle') {
      baseStyles.height = height || '40px'
      baseStyles.width = width || '40px'
      baseStyles.borderRadius = '50%'
    } else if (variant === 'card' || variant === 'image') {
      baseStyles.height = height || '200px'
      baseStyles.width = width || '100%'
      baseStyles.borderRadius = '12px'
    }
    
    return baseStyles
  }

  return (
    <>
      {elements.map((key) => (
        <span
          key={key}
          className={`gt-skeleton ${className}`}
          style={getStyles()}
          aria-hidden="true"
        />
      ))}
    </>
  )
}
