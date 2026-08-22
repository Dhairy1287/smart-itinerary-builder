'use client'

import React from 'react'

interface AuthPageShellProps {
  /** Content for the left decorative panel */
  panelContent: React.ReactNode
  /** The form content for the right panel */
  children: React.ReactNode
}

/**
 * Two-column auth page shell.
 * Left: decorative/branded panel
 * Right: form panel
 * Mobile: stacked, panel on top
 */
export function AuthPageShell({ panelContent, children }: AuthPageShellProps) {
  return (
    <div className="auth-root">
      {/* Left decorative panel */}
      <div className="auth-panel" aria-hidden="true">
        <div className="auth-panel-grid" />
        <div className="auth-panel-orb auth-panel-orb-1" />
        <div className="auth-panel-orb auth-panel-orb-2" />
        <div style={{ position: 'relative', zIndex: 10, width: '100%' }}>
          {panelContent}
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-form-panel">
        <div className="auth-card animate-fade-in-up">
          {children}
        </div>
      </div>
    </div>
  )
}

/** Globe icon SVG for the panel */
export function GlobeIcon({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer ring */}
      <circle cx="40" cy="40" r="36" stroke="rgba(99,102,241,0.5)" strokeWidth="2" />
      <circle cx="40" cy="40" r="28" stroke="rgba(99,102,241,0.3)" strokeWidth="1" />
      <circle cx="40" cy="40" r="20" stroke="rgba(99,102,241,0.2)" strokeWidth="1" />
      {/* Latitude lines */}
      <ellipse cx="40" cy="40" rx="36" ry="14" stroke="rgba(99,102,241,0.4)" strokeWidth="1" />
      <ellipse cx="40" cy="40" rx="36" ry="24" stroke="rgba(99,102,241,0.2)" strokeWidth="1" />
      {/* Vertical line */}
      <line x1="40" y1="4" x2="40" y2="76" stroke="rgba(99,102,241,0.3)" strokeWidth="1" />
      {/* Center dot */}
      <circle cx="40" cy="40" r="4" fill="rgba(99,102,241,0.8)" />
      {/* Sparkles */}
      <circle cx="16" cy="20" r="2" fill="rgba(251,191,36,0.7)" />
      <circle cx="62" cy="58" r="2" fill="rgba(251,191,36,0.5)" />
      <circle cx="68" cy="24" r="1.5" fill="rgba(52,211,153,0.7)" />
      <circle cx="12" cy="55" r="1.5" fill="rgba(52,211,153,0.5)" />
    </svg>
  )
}

/** Destination card for the decorative panel */
export function DestinationCard({
  city,
  country,
  emoji,
}: {
  city: string
  country: string
  emoji: string
}) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.07)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '12px',
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <span style={{ fontSize: '1.25rem' }}>{emoji}</span>
      <div>
        <div style={{ color: '#ffffff', fontSize: '0.875rem', fontWeight: 600 }}>{city}</div>
        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>{country}</div>
      </div>
    </div>
  )
}

/** Standard left-panel content */
export function AuthPanelContent({
  title,
  subtitle,
  destinations,
}: {
  title: string
  subtitle: string
  destinations?: Array<{ city: string; country: string; emoji: string }>
}) {
  const defaultDest = [
    { city: 'Paris', country: 'France', emoji: '🗼' },
    { city: 'Tokyo', country: 'Japan', emoji: '⛩️' },
    { city: 'Santorini', country: 'Greece', emoji: '🏛️' },
  ]
  const dests = destinations ?? defaultDest

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '28px' }}>
      {/* Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        <GlobeIcon size={72} />
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            color: '#ffffff',
            fontSize: '2rem',
            fontWeight: 800,
            margin: 0,
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}>
            🌍 GlobeTrotter
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.5)',
            fontSize: '0.875rem',
            margin: '6px 0 0',
            fontWeight: 400,
          }}>
            Your passport to adventure
          </p>
        </div>
      </div>

      {/* Tagline */}
      <div style={{ textAlign: 'center', maxWidth: '280px' }}>
        <h2 style={{
          color: '#ffffff',
          fontSize: '1.25rem',
          fontWeight: 700,
          margin: '0 0 8px',
          lineHeight: 1.3,
          letterSpacing: '-0.02em',
        }}>
          {title}
        </h2>
        <p style={{
          color: 'rgba(255,255,255,0.55)',
          fontSize: '0.875rem',
          margin: 0,
          lineHeight: 1.6,
        }}>
          {subtitle}
        </p>
      </div>

      {/* Destination cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', maxWidth: '240px' }}>
        {dests.map((d) => (
          <DestinationCard key={d.city} {...d} />
        ))}
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '24px', justifyContent: 'center' }}>
        {[
          { value: '50K+', label: 'Travelers' },
          { value: '120+', label: 'Countries' },
          { value: '4.9★', label: 'Rating' },
        ].map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center' }}>
            <div style={{ color: '#ffffff', fontSize: '1.125rem', fontWeight: 700 }}>{stat.value}</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.75rem' }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
