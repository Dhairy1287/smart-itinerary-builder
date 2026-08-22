'use client'

import React, { useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastProps {
  id: string
  message: string
  type: ToastType
  onClose: (id: string) => void
}

const toastStyles = {
  success: { bg: '#f0fdf4', border: '#bbf7d0', text: '#166534', icon: <CheckCircle size={20} color="#16a34a" /> },
  error: { bg: '#fef2f2', border: '#fecaca', text: '#991b1b', icon: <AlertCircle size={20} color="#dc2626" /> },
  info: { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', icon: <Info size={20} color="#2563eb" /> },
  warning: { bg: '#fffbeb', border: '#fde68a', text: '#92400e', icon: <AlertTriangle size={20} color="#d97706" /> }
}

export function Toast({ id, message, type, onClose }: ToastProps) {
  const [isLeaving, setIsLeaving] = useState(false)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLeaving(true)
      setTimeout(() => onClose(id), 300)
    }, 5000)
    return () => clearTimeout(timer)
  }, [id, onClose])

  const style = toastStyles[type]

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '16px',
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
        borderRadius: '8px',
        boxShadow: 'var(--shadow-md)',
        width: '320px',
        animation: isLeaving ? 'slideOutRight 0.3s forwards' : 'slideInRight 0.3s forwards',
        pointerEvents: 'auto'
      }}
      role="alert"
    >
      <div style={{ flexShrink: 0 }}>{style.icon}</div>
      <div style={{ flex: 1, color: style.text, fontSize: '0.875rem', fontWeight: 500 }}>
        {message}
      </div>
      <button
        onClick={() => {
          setIsLeaving(true)
          setTimeout(() => onClose(id), 300)
        }}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          color: style.text,
          opacity: 0.7,
          display: 'flex'
        }}
      >
        <X size={16} />
      </button>
    </div>
  )
}
