'use client'

import React, { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Search, Plus, Calendar, MapPin, DollarSign, Eye, Pencil, Trash2,
  Share2, ChevronLeft, ChevronRight, ArrowUpDown, Filter, Loader2,
  AlertCircle, X, Menu, LogOut, Plane
} from 'lucide-react'
import { deleteTripAction } from '@/lib/actions/tripActions'
import { centsToAmount } from '@/lib/utils'
import type { TripStatus } from '@prisma/client'

// ============================================================
// TYPES
// ============================================================

interface TripWithCounts {
  id: string
  name: string
  description: string | null
  coverImage: string | null
  startDate: string | Date
  endDate: string | Date
  budgetCents: number | null
  currency: string
  status: TripStatus
  createdAt: string | Date
  _count: { stops: number }
}

interface TripListResult {
  trips: TripWithCounts[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

interface TripsClientProps {
  user: { id: string; name: string; email: string; image?: string | null }
  initialData: TripListResult
}

// ============================================================
// HELPERS
// ============================================================

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PLANNING', label: 'Planning' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const SORT_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'createdAt:desc', label: 'Newest First' },
  { value: 'createdAt:asc', label: 'Oldest First' },
  { value: 'startDate:asc', label: 'Date ↑' },
  { value: 'startDate:desc', label: 'Date ↓' },
  { value: 'name:asc', label: 'Name A–Z' },
  { value: 'name:desc', label: 'Name Z–A' },
]

function StatusBadge({ status }: { status: TripStatus }) {
  const colors: Record<TripStatus, { bg: string; color: string }> = {
    DRAFT: { bg: '#f1f5f9', color: '#475569' },
    PLANNING: { bg: '#eef2ff', color: '#4f46e5' },
    ACTIVE: { bg: '#ecfdf5', color: '#059669' },
    COMPLETED: { bg: '#eff6ff', color: '#2563eb' },
    CANCELLED: { bg: '#fef2f2', color: '#dc2626' },
  }
  const c = colors[status] || colors.DRAFT
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 100,
      background: c.bg, color: c.color,
      fontSize: '0.75rem', fontWeight: 600,
      textTransform: 'capitalize',
    }}>
      {status.toLowerCase()}
    </span>
  )
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export function TripsClient({ user, initialData }: TripsClientProps) {
  const router = useRouter()
  const [data, setData] = useState<TripListResult>(initialData)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sort, setSort] = useState('createdAt:desc')
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<TripWithCounts | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Mobile
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Fetch trips
  const fetchTrips = useCallback(async (params: {
    search?: string; status?: string; sort?: string; page?: number
  }) => {
    setLoading(true)
    setError(null)
    try {
      const [sortBy, sortOrder] = (params.sort || sort).split(':')
      const query = new URLSearchParams()
      if (params.search ?? search) query.set('search', params.search ?? search)
      if (params.status ?? statusFilter) query.set('status', params.status ?? statusFilter)
      query.set('sortBy', sortBy)
      query.set('sortOrder', sortOrder)
      query.set('page', String(params.page ?? page))
      query.set('pageSize', '12')

      const res = await fetch(`/api/trips?${query}`)
      const json = await res.json()
      if (json.success) {
        setData(json.data)
      } else {
        setError(json.error?.message || 'Failed to load trips')
      }
    } catch {
      setError('Failed to load trips. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, sort, page])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTrips({ search, page: 1 })
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  function handleStatusChange(val: string) {
    setStatusFilter(val)
    setPage(1)
    fetchTrips({ status: val, page: 1 })
  }

  function handleSortChange(val: string) {
    setSort(val)
    setPage(1)
    fetchTrips({ sort: val, page: 1 })
  }

  function handlePageChange(newPage: number) {
    setPage(newPage)
    fetchTrips({ page: newPage })
  }

  // Delete
  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      const result = await deleteTripAction(deleteTarget.id)
      if (result.success) {
        setDeleteTarget(null)
        fetchTrips({ page })
      } else {
        setDeleteError(result.error?.message || 'Failed to delete trip')
      }
    } catch {
      setDeleteError('Failed to delete trip')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--gt-slate-50)',
      fontFamily: 'var(--font-sans)',
    }}>
      {/* Header */}
      <header style={{
        background: '#fff', borderBottom: '1px solid var(--gt-slate-200)',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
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

          <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }} className="desktop-nav">
            <Link href="/dashboard" style={{
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--gt-slate-600)', textDecoration: 'none',
            }}>Dashboard</Link>
            <Link href="/trips" style={{
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--gt-indigo-500)', textDecoration: 'none',
            }}>My Trips</Link>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }} className="desktop-nav">
            <span style={{ fontSize: '0.875rem', color: 'var(--gt-slate-600)' }}>{user.name}</span>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              style={{
                padding: '6px 14px', borderRadius: 8,
                background: 'var(--gt-slate-100)',
                border: '1px solid var(--gt-slate-200)',
                color: 'var(--gt-slate-600)', fontSize: '0.8125rem',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >Sign Out</button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-btn"
            style={{
              display: 'none', background: 'none', border: 'none',
              cursor: 'pointer', color: 'var(--gt-navy-900)', padding: 4,
            }}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
        {/* Title row */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 24, flexWrap: 'wrap', gap: 12,
        }}>
          <h1 style={{
            margin: 0, fontSize: '1.5rem', fontWeight: 700,
            color: 'var(--gt-navy-900)',
          }}>🗺️ My Trips</h1>
          <Link href="/trips/new" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '10px 20px', borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            color: '#fff', fontWeight: 600, textDecoration: 'none',
            fontSize: '0.875rem',
            boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
          }}>
            <Plus size={16} /> New Trip
          </Link>
        </div>

        {/* Filters */}
        <div style={{
          display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap',
          alignItems: 'center',
        }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
            <Search size={16} style={{
              position: 'absolute', left: 12, top: '50%',
              transform: 'translateY(-50%)', color: 'var(--gt-slate-400)',
            }} />
            <input
              type="text"
              placeholder="Search trips..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="gt-input has-icon"
              style={{ paddingLeft: 38 }}
            />
          </div>

          {/* Status filter */}
          <div style={{ position: 'relative' }}>
            <Filter size={14} style={{
              position: 'absolute', left: 10, top: '50%',
              transform: 'translateY(-50%)', color: 'var(--gt-slate-400)',
              pointerEvents: 'none',
            }} />
            <select
              value={statusFilter}
              onChange={e => handleStatusChange(e.target.value)}
              className="gt-input"
              style={{ paddingLeft: 32, cursor: 'pointer', minWidth: 150 }}
            >
              {STATUS_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div style={{ position: 'relative' }}>
            <ArrowUpDown size={14} style={{
              position: 'absolute', left: 10, top: '50%',
              transform: 'translateY(-50%)', color: 'var(--gt-slate-400)',
              pointerEvents: 'none',
            }} />
            <select
              value={sort}
              onChange={e => handleSortChange(e.target.value)}
              className="gt-input"
              style={{ paddingLeft: 32, cursor: 'pointer', minWidth: 150 }}
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="gt-alert gt-alert-error" style={{ marginBottom: 20 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
            <button onClick={() => fetchTrips({ page })} style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: '#991b1b', cursor: 'pointer', fontWeight: 600,
              fontSize: '0.8125rem', fontFamily: 'inherit',
            }}>Retry</button>
          </div>
        )}

        {/* Loading overlay */}
        {loading && (
          <div style={{
            display: 'flex', justifyContent: 'center', padding: '40px 0',
          }}>
            <Loader2 size={32} style={{
              color: 'var(--gt-indigo-500)',
              animation: 'spin 0.7s linear infinite',
            }} />
          </div>
        )}

        {/* Trip Grid */}
        {!loading && data.trips.length === 0 && (
          <div style={{
            background: '#fff', borderRadius: 12,
            border: '1px solid var(--gt-slate-200)',
            padding: '60px 24px', textAlign: 'center',
          }}>
            <Plane size={48} style={{ color: 'var(--gt-slate-300)', marginBottom: 16 }} />
            <h3 style={{
              margin: '0 0 8px', fontSize: '1.125rem', fontWeight: 600,
              color: 'var(--gt-navy-900)',
            }}>
              {search || statusFilter ? 'No trips match your filters' : 'No trips yet'}
            </h3>
            <p style={{
              margin: '0 0 20px', fontSize: '0.9375rem',
              color: 'var(--gt-slate-500)',
            }}>
              {search || statusFilter
                ? 'Try adjusting your search or filters.'
                : 'Start planning your first adventure!'}
            </p>
            {!search && !statusFilter && (
              <Link href="/trips/new" style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '10px 24px', borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: '#fff', fontWeight: 600, textDecoration: 'none',
              }}>
                <Plus size={16} /> Plan New Trip
              </Link>
            )}
          </div>
        )}

        {!loading && data.trips.length > 0 && (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 20,
            }}>
              {data.trips.map(trip => (
                <div key={trip.id} style={{
                  background: '#fff', borderRadius: 12,
                  border: '1px solid var(--gt-slate-200)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  overflow: 'hidden', transition: 'box-shadow 0.2s',
                }}
                  onMouseOver={e => {
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'
                  }}
                >
                  {/* Cover */}
                  <div style={{
                    height: 140,
                    background: trip.coverImage
                      ? `url(${trip.coverImage}) center/cover`
                      : 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)',
                    position: 'relative',
                  }}>
                    <div style={{
                      position: 'absolute', top: 10, right: 10,
                    }}>
                      <StatusBadge status={trip.status} />
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '16px 20px' }}>
                    <h3 style={{
                      margin: '0 0 8px', fontSize: '1rem', fontWeight: 600,
                      color: 'var(--gt-navy-900)',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>{trip.name}</h3>

                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      fontSize: '0.8125rem', color: 'var(--gt-slate-500)',
                      marginBottom: 8,
                    }}>
                      <Calendar size={13} />
                      {formatDate(trip.startDate)} — {formatDate(trip.endDate)}
                    </div>

                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      marginBottom: 12,
                    }}>
                      <span style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        fontSize: '0.75rem', color: 'var(--gt-slate-400)',
                      }}>
                        <MapPin size={12} />
                        {trip._count.stops} destination{trip._count.stops !== 1 ? 's' : ''}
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

                    {/* Actions */}
                    <div style={{
                      display: 'flex', gap: 8,
                      borderTop: '1px solid var(--gt-slate-100)',
                      paddingTop: 12,
                    }}>
                      <Link href={`/trips/${trip.id}/builder`} style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '6px 12px', borderRadius: 6,
                        background: 'var(--gt-slate-50)',
                        border: '1px solid var(--gt-slate-200)',
                        color: 'var(--gt-indigo-500)', fontSize: '0.8125rem',
                        fontWeight: 500, textDecoration: 'none',
                        cursor: 'pointer',
                      }}>
                        <Eye size={13} /> View
                      </Link>
                      <Link href={`/trips/${trip.id}/builder`} style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '6px 12px', borderRadius: 6,
                        background: 'var(--gt-slate-50)',
                        border: '1px solid var(--gt-slate-200)',
                        color: 'var(--gt-slate-600)', fontSize: '0.8125rem',
                        fontWeight: 500, textDecoration: 'none',
                        cursor: 'pointer',
                      }}>
                        <Pencil size={13} /> Edit
                      </Link>
                      <button onClick={() => setDeleteTarget(trip)} style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '6px 12px', borderRadius: 6,
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#dc2626', fontSize: '0.8125rem',
                        fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                      }}>
                        <Trash2 size={13} /> Delete
                      </button>
                      <button style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '6px 12px', borderRadius: 6,
                        background: 'var(--gt-slate-50)',
                        border: '1px solid var(--gt-slate-200)',
                        color: 'var(--gt-slate-400)', fontSize: '0.8125rem',
                        fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                        marginLeft: 'auto',
                      }}
                        title="Sharing coming soon"
                      >
                        <Share2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 8, marginTop: 32,
              }}>
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  style={{
                    padding: '8px 14px', borderRadius: 8,
                    background: page <= 1 ? 'var(--gt-slate-100)' : '#fff',
                    border: '1px solid var(--gt-slate-200)',
                    color: page <= 1 ? 'var(--gt-slate-300)' : 'var(--gt-navy-900)',
                    cursor: page <= 1 ? 'not-allowed' : 'pointer',
                    fontSize: '0.875rem', fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span style={{
                  fontSize: '0.875rem', color: 'var(--gt-slate-500)', padding: '0 8px',
                }}>
                  Page {data.page} of {data.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= data.totalPages}
                  style={{
                    padding: '8px 14px', borderRadius: 8,
                    background: page >= data.totalPages ? 'var(--gt-slate-100)' : '#fff',
                    border: '1px solid var(--gt-slate-200)',
                    color: page >= data.totalPages ? 'var(--gt-slate-300)' : 'var(--gt-navy-900)',
                    cursor: page >= data.totalPages ? 'not-allowed' : 'pointer',
                    fontSize: '0.875rem', fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24,
        }}
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div style={{
            background: '#fff', borderRadius: 16, padding: '28px',
            maxWidth: 440, width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{
              margin: '0 0 8px', fontSize: '1.125rem', fontWeight: 700,
              color: 'var(--gt-navy-900)',
            }}>🗑️ Delete Trip?</h3>
            <p style={{
              margin: '0 0 20px', fontSize: '0.9375rem',
              color: 'var(--gt-slate-500)', lineHeight: 1.5,
            }}>
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>?
              This will permanently remove the trip and all its stops.
            </p>
            {deleteError && (
              <div className="gt-alert gt-alert-error" style={{ marginBottom: 16 }}>
                <AlertCircle size={16} />
                <span>{deleteError}</span>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                style={{
                  padding: '10px 20px', borderRadius: 10,
                  background: 'var(--gt-slate-100)',
                  border: '1px solid var(--gt-slate-200)',
                  color: 'var(--gt-slate-600)', fontSize: '0.9375rem',
                  fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >Cancel</button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '10px 20px', borderRadius: 10,
                  background: '#dc2626', color: '#fff',
                  border: 'none', fontSize: '0.9375rem',
                  fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 6,
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                {deleting ? (
                  <><Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} /> Deleting...</>
                ) : (
                  <><Trash2 size={16} /> Delete</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
        }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
