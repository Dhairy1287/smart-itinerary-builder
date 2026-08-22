'use client'

import React from 'react'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  // A simple pagination generator
  const getPages = () => {
    const pages = []
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(i)
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...')
      }
    }
    return pages
  }

  const PageButton = ({ page, active = false }: { page: number | string, active?: boolean }) => {
    if (page === '...') {
      return <span style={{ padding: '8px 12px', color: 'var(--gt-slate-400)' }}><MoreHorizontal size={16} /></span>
    }
    
    return (
      <button
        onClick={() => onPageChange(page as number)}
        style={{
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '6px',
          border: active ? '1px solid var(--gt-indigo-500)' : '1px solid var(--gt-slate-200)',
          background: active ? 'var(--gt-indigo-50)' : '#ffffff',
          color: active ? 'var(--gt-indigo-600)' : 'var(--gt-slate-700)',
          fontWeight: active ? 600 : 400,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          fontSize: '0.875rem'
        }}
        onMouseOver={(e) => {
          if (!active) {
            e.currentTarget.style.background = 'var(--gt-slate-50)'
            e.currentTarget.style.borderColor = 'var(--gt-slate-300)'
          }
        }}
        onMouseOut={(e) => {
          if (!active) {
            e.currentTarget.style.background = '#ffffff'
            e.currentTarget.style.borderColor = 'var(--gt-slate-200)'
          }
        }}
      >
        {page}
      </button>
    )
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', marginTop: '24px' }}>
      <button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        style={{
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '6px',
          border: '1px solid var(--gt-slate-200)',
          background: '#ffffff',
          color: currentPage === 1 ? 'var(--gt-slate-300)' : 'var(--gt-slate-700)',
          cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
        }}
      >
        <ChevronLeft size={16} />
      </button>
      
      {getPages().map((page, index) => (
        <PageButton key={index} page={page} active={page === currentPage} />
      ))}
      
      <button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        style={{
          width: '36px',
          height: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '6px',
          border: '1px solid var(--gt-slate-200)',
          background: '#ffffff',
          color: currentPage === totalPages ? 'var(--gt-slate-300)' : 'var(--gt-slate-700)',
          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
        }}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
