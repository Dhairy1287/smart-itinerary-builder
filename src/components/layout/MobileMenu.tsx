'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { X, Home, Map, PlusCircle, LogOut } from 'lucide-react'
import { User } from './AppHeader'
import { createPortal } from 'react-dom'

export interface MobileMenuProps {
  open: boolean
  onClose: () => void
  user?: User | null
}

export function MobileMenu({ open, onClose, user }: MobileMenuProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [open])

  if (!open) return null
  
  const initials = user?.name 
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U'
    
  const handleSignOut = () => {
    window.location.href = '/api/auth/signout'
  }

  const content = (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}>
      <div 
        style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)' }} 
        onClick={onClose}
        aria-hidden="true"
      />
      <div 
        style={{
          position: 'relative',
          width: '280px',
          maxWidth: '80vw',
          backgroundColor: '#ffffff',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--gt-slate-200)' }}>
          <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--gt-navy-900)' }}>Menu</span>
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gt-slate-500)', padding: '4px' }}
          >
            <X size={24} />
          </button>
        </div>
        
        <div style={{ padding: '24px', borderBottom: '1px solid var(--gt-slate-200)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              style={{ 
                width: '40px', height: '40px', borderRadius: '50%', 
                backgroundColor: 'var(--gt-indigo-100)', color: 'var(--gt-indigo-700)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600
              }}
            >
              {user?.image ? (
                <img src={user.image} alt="User" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                initials
              )}
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--gt-navy-900)' }}>{user?.name || 'User'}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gt-slate-500)' }}>{user?.email || ''}</div>
            </div>
          </div>
        </div>
        
        <nav style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <Link 
            href="/dashboard" 
            onClick={onClose}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: 'var(--gt-slate-700)', fontWeight: 500 }}
          >
            <Home size={20} color="var(--gt-slate-400)" />
            Dashboard
          </Link>
          <Link 
            href="/trips" 
            onClick={onClose}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: 'var(--gt-slate-700)', fontWeight: 500 }}
          >
            <Map size={20} color="var(--gt-slate-400)" />
            My Trips
          </Link>
          <Link 
            href="/trips/new" 
            onClick={onClose}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', textDecoration: 'none', color: 'var(--gt-indigo-600)', fontWeight: 600, backgroundColor: 'var(--gt-indigo-50)' }}
          >
            <PlusCircle size={20} />
            Plan New Trip
          </Link>
        </nav>
        
        <div style={{ padding: '16px', borderTop: '1px solid var(--gt-slate-200)' }}>
          <button 
            onClick={handleSignOut}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gt-red-600)', fontWeight: 500, fontSize: '1rem' }}
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )

  if (typeof document === 'undefined') return null
  return createPortal(content, document.body)
}
