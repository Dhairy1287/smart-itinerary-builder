import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'GlobeTrotter — Your Passport to Adventure',
  description: 'Plan your perfect travel itinerary with GlobeTrotter. Join 50,000+ travelers exploring the world.',
}

export default function HomePage() {
  return (
    <main style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f2044 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      fontFamily: 'Inter, system-ui, sans-serif',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Orbs */}
      <div style={{
        position: 'absolute', width: 500, height: 500,
        borderRadius: '50%', top: -150, right: -150,
        background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
        animation: 'float 8s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', width: 400, height: 400,
        borderRadius: '50%', bottom: -100, left: -100,
        background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
        animation: 'float 10s ease-in-out infinite reverse',
      }} />

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 10,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 32, textAlign: 'center', maxWidth: 640,
      }}>
        {/* Logo */}
        <div>
          <div style={{ fontSize: '3.5rem', marginBottom: 12, lineHeight: 1 }}>🌍</div>
          <h1 style={{
            margin: 0, fontSize: 'clamp(2rem, 6vw, 3.5rem)',
            fontWeight: 800, color: '#ffffff',
            letterSpacing: '-0.04em', lineHeight: 1,
          }}>
            GlobeTrotter
          </h1>
          <p style={{
            margin: '10px 0 0',
            fontSize: '1.125rem',
            color: 'rgba(255,255,255,0.55)',
            fontWeight: 400,
          }}>
            Your passport to adventure
          </p>
        </div>

        {/* Tagline */}
        <p style={{
          margin: 0,
          fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
          color: 'rgba(255,255,255,0.75)',
          lineHeight: 1.6,
          maxWidth: 480,
        }}>
          Plan extraordinary trips, discover hidden gems, and explore the world with confidence.
        </p>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { value: '50K+', label: 'Happy Travelers' },
            { value: '120+', label: 'Countries' },
            { value: '4.9★', label: 'App Rating' },
          ].map((stat) => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{ color: '#ffffff', fontSize: '1.5rem', fontWeight: 700 }}>{stat.value}</div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.875rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link
            href="/signup"
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              padding: '14px 32px', borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              color: '#ffffff', fontWeight: 600, textDecoration: 'none',
              fontSize: '1rem',
              boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
              transition: 'all 0.2s',
            }}
          >
            Start for Free
          </Link>
          <Link
            href="/login"
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              padding: '14px 32px', borderRadius: 10,
              background: 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#ffffff', fontWeight: 600, textDecoration: 'none',
              fontSize: '1rem',
              transition: 'all 0.2s',
            }}
          >
            Sign In
          </Link>
        </div>

        {/* Feature chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {['✈️ Smart Itineraries', '🗺️ Destination Guide', '🏨 Hotel Finder', '🌤️ Weather Alerts'].map((feat) => (
            <span key={feat} style={{
              padding: '6px 14px', borderRadius: 100,
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.65)',
              fontSize: '0.8125rem',
            }}>
              {feat}
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}
