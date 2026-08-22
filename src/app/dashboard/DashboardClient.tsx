'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import {
  MapPin, Calendar, TrendingUp, Plus, Search, Menu, X,
  ChevronRight, Globe, Plane, DollarSign, Clock, LogOut, User as UserIcon
} from 'lucide-react'
import type { Trip } from '@prisma/client'
import { centsToAmount } from '@/lib/utils'

// ============================================================
// TYPES
// ============================================================

interface DashboardUser {
  id: string
  name: string
  email: string
  image?: string | null
  role: string
}

interface TripWithCounts extends Trip {
  _count: { stops: number }
}

interface DashboardStats {
  total: number
  upcoming: TripWithCounts[]
  recent: TripWithCounts[]
}

interface CityItem {
  id: string
  name: string
  country: string
  countryCode: string
  region: string | null
  imageUrl: string | null
}

interface DashboardClientProps {
  user: DashboardUser
  stats: DashboardStats
  popularCities: CityItem[]
}

// ============================================================
// HELPER COMPONENTS
// ============================================================

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatDateRange(start: Date | string, end: Date | string): string {
  return `${formatDate(start)} — ${formatDate(end)}`
}

function UserAvatar({ user, size = 40 }: { user: DashboardUser; size?: number }) {
  if (user.image) {
    return (
      <img
        src={user.image}
        alt={user.name}
        style={{
          width: size, height: size, borderRadius: '50%',
          objectFit: 'cover', border: '2px solid var(--gt-slate-200)',
        }}
      />
    )
  }
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 700, fontSize: size * 0.35,
      letterSpacing: '-0.02em',
    }}>
      {initials}
    </div>
  )
}

function StatCard({ icon, label, value, color }: {
  icon: React.ReactNode; label: string; value: string | number; color: string
}) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, padding: '20px 24px',
      border: '1px solid var(--gt-slate-200)',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 200,
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: color, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {icon}
      </div>
      <div>
        <div style={{
          fontSize: '1.5rem', fontWeight: 700,
          color: 'var(--gt-navy-900)', lineHeight: 1,
        }}>{value}</div>
        <div style={{
          fontSize: '0.8125rem', color: 'var(--gt-slate-500)',
          marginTop: 4,
        }}>{label}</div>
      </div>
    </div>
  )
}

function TripCard({ trip }: { trip: TripWithCounts }) {
  const isUpcoming = new Date(trip.startDate) > new Date()
  const daysUntil = Math.ceil((new Date(trip.startDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  return (
    <Link href={`/trips/${trip.id}/builder`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div style={{
        background: '#fff', borderRadius: 12,
        border: '1px solid var(--gt-slate-200)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        overflow: 'hidden', transition: 'box-shadow 0.2s, transform 0.2s',
        cursor: 'pointer',
      }}
        onMouseOver={e => {
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
          e.currentTarget.style.transform = 'translateY(-2px)'
        }}
        onMouseOut={e => {
          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'
          e.currentTarget.style.transform = 'translateY(0)'
        }}
      >
        {/* Cover Image */}
        <div style={{
          height: 120,
          background: trip.coverImage
            ? `url(${trip.coverImage}) center/cover`
            : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          position: 'relative',
        }}>
          {isUpcoming && daysUntil > 0 && (
            <span style={{
              position: 'absolute', top: 8, right: 8,
              background: 'rgba(16,185,129,0.9)', color: '#fff',
              padding: '3px 10px', borderRadius: 100,
              fontSize: '0.75rem', fontWeight: 600,
            }}>
              In {daysUntil} day{daysUntil !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div style={{ padding: '14px 16px' }}>
          <h3 style={{
            margin: '0 0 6px', fontSize: '0.9375rem', fontWeight: 600,
            color: 'var(--gt-navy-900)', lineHeight: 1.3,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{trip.name}</h3>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: '0.8125rem', color: 'var(--gt-slate-500)',
          }}>
            <Calendar size={13} />
            <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, marginTop: 8,
          }}>
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: '0.75rem', color: 'var(--gt-slate-400)',
            }}>
              <MapPin size={12} />
              {trip._count.stops} stop{trip._count.stops !== 1 ? 's' : ''}
            </span>
            {trip.budgetCents != null && (
              <span style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: '0.75rem', color: 'var(--gt-slate-400)',
              }}>
                <DollarSign size={12} />
                {trip.currency} {centsToAmount(trip.budgetCents)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

function DestinationCard({ city }: { city: CityItem }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, overflow: 'hidden',
      border: '1px solid var(--gt-slate-200)',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      transition: 'box-shadow 0.2s, transform 0.2s',
      cursor: 'pointer',
    }}
      onMouseOver={e => {
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseOut={e => {
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <div style={{
        height: 100,
        background: city.imageUrl
          ? `url(${city.imageUrl}) center/cover`
          : 'linear-gradient(135deg, #1e3a5f, #0f172a)',
      }} />
      <div style={{ padding: '10px 14px' }}>
        <div style={{
          fontSize: '0.875rem', fontWeight: 600,
          color: 'var(--gt-navy-900)',
        }}>{city.name}</div>
        <div style={{
          fontSize: '0.75rem', color: 'var(--gt-slate-400)',
        }}>{city.country}</div>
      </div>
    </div>
  )
}

// ============================================================
// MAIN DASHBOARD
// ============================================================

export function DashboardClient({ user, stats, popularCities }: DashboardClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const nextUpcoming = stats.upcoming[0]
  const daysUntilNext = nextUpcoming
    ? Math.ceil((new Date(nextUpcoming.startDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--gt-slate-50)',
      fontFamily: 'var(--font-sans)',
    }}>
      {/* ============ HEADER ============ */}
      <header style={{
        background: '#fff', borderBottom: '1px solid var(--gt-slate-200)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto',
          padding: '0 24px', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <Link href="/dashboard" style={{
            display: 'flex', alignItems: 'center', gap: 8,
            textDecoration: 'none', color: 'inherit',
          }}>
            <span style={{ fontSize: '1.5rem' }}>🌍</span>
            <span style={{
              fontWeight: 800, fontSize: '1.25rem',
              color: 'var(--gt-navy-900)', letterSpacing: '-0.03em',
            }}>GlobeTrotter</span>
          </Link>

          {/* Desktop Nav */}
          <nav style={{
            display: 'flex', alignItems: 'center', gap: 24,
          }}
            className="desktop-nav"
          >
            <Link href="/dashboard" style={{
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--gt-indigo-500)', textDecoration: 'none',
            }}>Dashboard</Link>
            <Link href="/trips" style={{
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--gt-slate-600)', textDecoration: 'none',
            }}>My Trips</Link>
          </nav>

          {/* Desktop Right */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 16,
          }}
            className="desktop-nav"
          >
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{
                position: 'absolute', left: 10, top: '50%',
                transform: 'translateY(-50%)', color: 'var(--gt-slate-400)',
              }} />
              <input
                type="text"
                placeholder="Search destinations..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  padding: '8px 12px 8px 34px', borderRadius: 8,
                  border: '1px solid var(--gt-slate-200)',
                  background: 'var(--gt-slate-50)',
                  fontSize: '0.8125rem', width: 200,
                  outline: 'none', fontFamily: 'inherit',
                }}
              />
            </div>

            {/* User */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <UserAvatar user={user} size={34} />
              <span style={{
                fontSize: '0.875rem', fontWeight: 500,
                color: 'var(--gt-navy-900)',
              }}>{user.name}</span>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              style={{
                padding: '6px 14px', borderRadius: 8,
                background: 'var(--gt-slate-100)',
                border: '1px solid var(--gt-slate-200)',
                color: 'var(--gt-slate-600)', fontSize: '0.8125rem',
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none', background: 'none', border: 'none',
              cursor: 'pointer', color: 'var(--gt-navy-900)', padding: 4,
            }}
            className="mobile-menu-btn"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div style={{
            borderTop: '1px solid var(--gt-slate-200)',
            padding: '16px 24px', background: '#fff',
          }}
            className="mobile-menu-panel"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <UserAvatar user={user} size={36} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{user.name}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--gt-slate-500)' }}>{user.email}</div>
                </div>
              </div>
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} style={{
                padding: '10px 0', fontSize: '0.9375rem', color: 'var(--gt-navy-900)',
                textDecoration: 'none', fontWeight: 500,
              }}>📊 Dashboard</Link>
              <Link href="/trips" onClick={() => setMobileMenuOpen(false)} style={{
                padding: '10px 0', fontSize: '0.9375rem', color: 'var(--gt-navy-900)',
                textDecoration: 'none', fontWeight: 500,
              }}>🗺️ My Trips</Link>
              <Link href="/trips/new" onClick={() => setMobileMenuOpen(false)} style={{
                padding: '10px 0', fontSize: '0.9375rem', color: 'var(--gt-indigo-500)',
                textDecoration: 'none', fontWeight: 600,
              }}>➕ Plan New Trip</Link>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                style={{
                  padding: '10px 0', fontSize: '0.9375rem', color: 'var(--gt-red-500)',
                  background: 'none', border: 'none', textAlign: 'left',
                  cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500,
                }}
              >🚪 Sign Out</button>
            </div>
          </div>
        )}
      </header>

      {/* ============ MAIN CONTENT ============ */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>

        {/* Hero Banner */}
        <section style={{
          background: 'linear-gradient(135deg, #0f172a, #1e3a5f)',
          borderRadius: 16, padding: '32px 36px', marginBottom: 32,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -60, right: -60,
            width: 200, height: 200, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
          }} />
          <div style={{
            position: 'absolute', bottom: -40, left: -40,
            width: 160, height: 160, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
          }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{
              margin: '0 0 8px', color: '#fff', fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
              fontWeight: 700, lineHeight: 1.3,
            }}>
              ✈️ Welcome back, {user.name.split(' ')[0]}!
            </h1>
            <p style={{
              margin: '0 0 20px', color: 'rgba(255,255,255,0.6)',
              fontSize: '1rem', lineHeight: 1.6, maxWidth: 480,
            }}>
              {stats.total === 0
                ? 'Ready to plan your first adventure? Start exploring the world!'
                : daysUntilNext && daysUntilNext > 0
                  ? `Your next trip is in ${daysUntilNext} day${daysUntilNext !== 1 ? 's' : ''} — ${nextUpcoming!.name}`
                  : `You have ${stats.total} trip${stats.total !== 1 ? 's' : ''} planned. Keep exploring!`
              }
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/trips/new" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '10px 24px', borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: '#fff', fontWeight: 600, textDecoration: 'none',
                fontSize: '0.9375rem',
                boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
                transition: 'all 0.2s',
              }}>
                <Plus size={18} />
                Plan New Trip
              </Link>
              <Link href="/trips" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '10px 24px', borderRadius: 10,
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff', fontWeight: 500, textDecoration: 'none',
                fontSize: '0.9375rem', transition: 'all 0.2s',
              }}>
                View All Trips
              </Link>
            </div>

            {/* Quick stats chips */}
            <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
              <span style={{
                padding: '5px 14px', borderRadius: 100,
                background: 'rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem',
              }}>
                🗺️ {stats.total} trip{stats.total !== 1 ? 's' : ''}
              </span>
              <span style={{
                padding: '5px 14px', borderRadius: 100,
                background: 'rgba(99,102,241,0.25)',
                color: '#c7d2fe', fontSize: '0.8125rem',
              }}>
                ✈️ {stats.upcoming.length} upcoming
              </span>
            </div>
          </div>
        </section>

        {/* Stats Row */}
        <section style={{
          display: 'flex', gap: 16, marginBottom: 32,
          flexWrap: 'wrap',
        }}>
          <StatCard
            icon={<Globe size={22} color="#fff" />}
            label="Total Trips"
            value={stats.total}
            color="rgba(99,102,241,0.15)"
          />
          <StatCard
            icon={<Plane size={22} color="#fff" />}
            label="Upcoming"
            value={stats.upcoming.length}
            color="rgba(16,185,129,0.15)"
          />
          <StatCard
            icon={<Clock size={22} color="#fff" />}
            label="Past Trips"
            value={stats.recent.length}
            color="rgba(245,158,11,0.15)"
          />
        </section>

        {/* Upcoming Trips */}
        <section style={{ marginBottom: 40 }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 16,
          }}>
            <h2 style={{
              margin: 0, fontSize: '1.25rem', fontWeight: 700,
              color: 'var(--gt-navy-900)',
            }}>Upcoming Trips</h2>
            {stats.upcoming.length > 0 && (
              <Link href="/trips" style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: '0.8125rem', color: 'var(--gt-indigo-500)',
                textDecoration: 'none', fontWeight: 500,
              }}>
                View All <ChevronRight size={14} />
              </Link>
            )}
          </div>

          {stats.upcoming.length === 0 ? (
            <div style={{
              background: '#fff', borderRadius: 12,
              border: '1px solid var(--gt-slate-200)',
              padding: '40px 24px', textAlign: 'center',
            }}>
              <Plane size={40} style={{ color: 'var(--gt-slate-300)', marginBottom: 12 }} />
              <h3 style={{
                margin: '0 0 8px', fontSize: '1rem', fontWeight: 600,
                color: 'var(--gt-navy-900)',
              }}>No upcoming trips</h3>
              <p style={{
                margin: '0 0 16px', fontSize: '0.875rem',
                color: 'var(--gt-slate-500)',
              }}>Start planning your next adventure!</p>
              <Link href="/trips/new" style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '10px 20px', borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: '#fff', fontWeight: 600, textDecoration: 'none',
                fontSize: '0.875rem',
              }}>
                <Plus size={16} /> Plan New Trip
              </Link>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
            }}>
              {stats.upcoming.map(trip => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}
        </section>

        {/* Previous Trips */}
        {stats.recent.length > 0 && (
          <section style={{ marginBottom: 40 }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 16,
            }}>
              <h2 style={{
                margin: 0, fontSize: '1.25rem', fontWeight: 700,
                color: 'var(--gt-navy-900)',
              }}>Previous Trips</h2>
              <Link href="/trips" style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: '0.8125rem', color: 'var(--gt-indigo-500)',
                textDecoration: 'none', fontWeight: 500,
              }}>
                View All <ChevronRight size={14} />
              </Link>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
            }}>
              {stats.recent.map(trip => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          </section>
        )}

        {/* Recommended Destinations */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{
            margin: '0 0 16px', fontSize: '1.25rem', fontWeight: 700,
            color: 'var(--gt-navy-900)',
          }}>
            🌟 Recommended Destinations
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 14,
          }}>
            {popularCities.slice(0, 8).map(city => (
              <DestinationCard key={city.id} city={city} />
            ))}
          </div>
        </section>

        {/* Popular Cities */}
        {popularCities.length > 8 && (
          <section style={{ marginBottom: 40 }}>
            <h2 style={{
              margin: '0 0 16px', fontSize: '1.25rem', fontWeight: 700,
              color: 'var(--gt-navy-900)',
            }}>
              🏙️ Popular Cities
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: 14,
            }}>
              {popularCities.slice(8).map(city => (
                <DestinationCard key={city.id} city={city} />
              ))}
            </div>
          </section>
        )}

        {/* Budget Highlights */}
        {(stats.upcoming.some(t => t.budgetCents) || stats.recent.some(t => t.budgetCents)) && (
          <section style={{ marginBottom: 40 }}>
            <h2 style={{
              margin: '0 0 16px', fontSize: '1.25rem', fontWeight: 700,
              color: 'var(--gt-navy-900)',
            }}>
              💰 Budget Highlights
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 16,
            }}>
              {[...stats.upcoming, ...stats.recent]
                .filter(t => t.budgetCents != null)
                .slice(0, 4)
                .map(trip => (
                  <div key={trip.id} style={{
                    background: '#fff', borderRadius: 12,
                    border: '1px solid var(--gt-slate-200)',
                    padding: '16px 20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <div>
                      <div style={{
                        fontSize: '0.9375rem', fontWeight: 600,
                        color: 'var(--gt-navy-900)',
                      }}>{trip.name}</div>
                      <div style={{
                        fontSize: '0.8125rem', color: 'var(--gt-slate-500)', marginTop: 2,
                      }}>{formatDateRange(trip.startDate, trip.endDate)}</div>
                    </div>
                    <div style={{
                      fontSize: '1.125rem', fontWeight: 700,
                      color: 'var(--gt-emerald-500)',
                    }}>
                      {trip.currency} {centsToAmount(trip.budgetCents)}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
      </main>

      {/* Mobile responsive styles */}
      <style>{`
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
          .mobile-menu-panel { display: none !important; }
        }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
