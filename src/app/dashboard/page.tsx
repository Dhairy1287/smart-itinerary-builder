import Link from 'next/link'
import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your GlobeTrotter travel dashboard',
}

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f0f4ff 100%)',
      fontFamily: 'Inter, system-ui, sans-serif',
      padding: '40px 24px',
    }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 40, flexWrap: 'wrap', gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.75rem' }}>🌍</span>
            <h1 style={{
              margin: 0, fontSize: '1.5rem', fontWeight: 800,
              color: 'var(--gt-navy-900)', letterSpacing: '-0.03em',
            }}>
              GlobeTrotter
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: 'var(--gt-slate-500)', fontSize: '0.9375rem' }}>
              Welcome, <strong style={{ color: 'var(--gt-navy-900)' }}>{session.user.name}</strong>
            </span>
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                style={{
                  padding: '8px 16px', borderRadius: 8,
                  background: 'var(--gt-slate-100)',
                  border: '1px solid var(--gt-slate-200)',
                  color: 'var(--gt-slate-600)', fontSize: '0.875rem',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>

        {/* Welcome Card */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
          borderRadius: 16, padding: '32px 36px', marginBottom: 32,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -60, right: -60,
            width: 200, height: 200, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
          }} />
          <h2 style={{ margin: '0 0 8px', color: '#ffffff', fontSize: '1.5rem', fontWeight: 700 }}>
            ✈️ Your next adventure awaits
          </h2>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.6)', fontSize: '1rem', lineHeight: 1.6 }}>
            Dashboard features are coming soon. The authentication system is fully functional!
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
            <span style={{
              padding: '6px 14px', borderRadius: 100,
              background: 'rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem',
            }}>
              🔐 Authenticated as {session.user.email}
            </span>
            <span style={{
              padding: '6px 14px', borderRadius: 100,
              background: 'rgba(99,102,241,0.3)',
              color: '#c7d2fe', fontSize: '0.8125rem',
            }}>
              Role: {session.user.role}
            </span>
          </div>
        </div>

        {/* Placeholder cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {[
            { emoji: '🗺️', title: 'My Itineraries', desc: 'Plan and manage your trips' },
            { emoji: '🔖', title: 'Saved Places', desc: 'Destinations you love' },
            { emoji: '📊', title: 'Travel Stats', desc: 'Your journey in numbers' },
          ].map((card) => (
            <div key={card.title} style={{
              background: '#ffffff', borderRadius: 12, padding: '24px',
              border: '1px solid var(--gt-slate-200)',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              cursor: 'default',
              transition: 'box-shadow 0.2s',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>{card.emoji}</div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1rem', fontWeight: 600, color: 'var(--gt-navy-900)' }}>
                {card.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--gt-slate-400)' }}>
                {card.desc} — <em>Coming soon</em>
              </p>
            </div>
          ))}
        </div>

        {/* Back to home */}
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link href="/" style={{ color: 'var(--gt-slate-400)', fontSize: '0.875rem', textDecoration: 'none' }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  )
}
