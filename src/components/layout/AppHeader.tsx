'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Menu, Search, LogOut, User as UserIcon } from 'lucide-react'
import { MobileMenu } from './MobileMenu'

export interface User {
  name?: string | null
  email?: string | null
  image?: string | null
}

export interface AppHeaderProps {
  user?: User | null
  showSearch?: boolean
  onSearch?: (query: string) => void
}

export function AppHeader({ user, showSearch, onSearch }: AppHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  const handleSignOut = () => {
    window.location.href = '/api/auth/signout'
  }

  const initials = user?.name 
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U'

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid var(--gt-slate-200)',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div 
          style={{
            maxWidth: '1280px',
            width: '100%',
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '100%'
          }}
        >
          {/* Left section: Logo & Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
            <Link 
              href="/dashboard" 
              style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--gt-navy-900)' }}
            >
              <span style={{ fontSize: '1.5rem' }}>🌍</span>
              <span style={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                GlobeTrotter
              </span>
            </Link>
            
            <nav style={{ display: 'none', gap: '24px' }} className="desktop-nav">
              <Link 
                href="/dashboard" 
                style={{ textDecoration: 'none', color: 'var(--gt-slate-600)', fontWeight: 500, fontSize: '0.9375rem', transition: 'color 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--gt-indigo-600)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--gt-slate-600)'}
              >
                Dashboard
              </Link>
              <Link 
                href="/trips" 
                style={{ textDecoration: 'none', color: 'var(--gt-slate-600)', fontWeight: 500, fontSize: '0.9375rem', transition: 'color 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--gt-indigo-600)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--gt-slate-600)'}
              >
                My Trips
              </Link>
            </nav>
            
            <style dangerouslySetInnerHTML={{__html: `
              @media (min-width: 768px) { .desktop-nav { display: flex !important; } }
              @media (max-width: 767px) { .mobile-nav-toggle { display: flex !important; } .desktop-search { display: none !important; } .desktop-user { display: none !important; } }
            `}} />
          </div>

          {/* Right section: Search & User */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {showSearch && (
              <div className="desktop-search" style={{ position: 'relative', width: '240px' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gt-slate-400)' }} />
                <input 
                  type="text" 
                  placeholder="Search trips..." 
                  onChange={(e) => onSearch?.(e.target.value)}
                  className="gt-input"
                  style={{ paddingLeft: '36px', height: '36px', fontSize: '0.875rem' }}
                />
              </div>
            )}
            
            <div className="desktop-user" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--gt-slate-200)' }}></div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div 
                  style={{ 
                    width: '36px', 
                    height: '36px', 
                    borderRadius: '50%', 
                    backgroundColor: 'var(--gt-indigo-100)', 
                    color: 'var(--gt-indigo-700)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    overflow: 'hidden'
                  }}
                >
                  {user?.image ? (
                    <img src={user.image} alt={user.name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    initials
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--gt-navy-900)', lineHeight: 1.2 }}>
                    {user?.name || 'User'}
                  </span>
                </div>
              </div>
              
              <button 
                onClick={handleSignOut}
                aria-label="Sign out"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--gt-slate-500)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px',
                  borderRadius: '6px',
                  transition: 'background 0.2s, color 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--gt-slate-100)';
                  e.currentTarget.style.color = 'var(--gt-red-600)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--gt-slate-500)';
                }}
              >
                <LogOut size={18} />
              </button>
            </div>
            
            {/* Mobile menu toggle */}
            <button 
              className="mobile-nav-toggle"
              onClick={() => setMobileMenuOpen(true)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--gt-navy-900)',
                padding: '4px'
              }}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu 
        open={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        user={user} 
      />
    </>
  )
}
