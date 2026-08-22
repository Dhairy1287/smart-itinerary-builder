import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Calendar, DollarSign, Hammer, ArrowLeft } from 'lucide-react';
import { centsToAmount } from '@/lib/utils';

export default async function TripDetailPage({ params }: { params: { tripId: string } }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
    include: {
      stops: {
        include: { city: true },
        orderBy: { order: 'asc' },
      },
      _count: { select: { stops: true, expenses: true } },
    },
  });

  if (!trip) redirect('/trips');

  const formatDate = (d: Date | string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <Link href="/trips" style={{ padding: 8, background: '#fff', border: '1px solid var(--gt-slate-200)', borderRadius: 8, color: 'var(--gt-slate-500)', display: 'flex' }}>
          <ArrowLeft size={20} />
        </Link>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: '0 0 4px', fontSize: '1.875rem', fontWeight: 800, color: 'var(--gt-navy-900)' }}>{trip.name}</h1>
          <p style={{ margin: 0, color: 'var(--gt-slate-500)' }}>{formatDate(trip.startDate)} — {formatDate(trip.endDate)}</p>
        </div>
        <span style={{
          padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600,
          background: trip.status === 'ACTIVE' ? '#dcfce7' : trip.status === 'COMPLETED' ? '#e0e7ff' : '#f1f5f9',
          color: trip.status === 'ACTIVE' ? '#16a34a' : trip.status === 'COMPLETED' ? '#4f46e5' : '#64748b',
        }}>
          {trip.status}
        </span>
      </div>

      {/* Cover Image */}
      {trip.coverImage && (
        <div style={{ marginBottom: 32, borderRadius: 12, overflow: 'hidden', height: 240 }}>
          <img src={trip.coverImage} alt={trip.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40 }}>
        <Link href={`/trips/${trip.id}/builder`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', background: 'var(--gt-primary)', color: '#fff', borderRadius: 10, fontWeight: 600, textDecoration: 'none' }}>
          <Hammer size={20} /> Itinerary Builder
        </Link>
        <Link href={`/trips/${trip.id}/budget`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', background: '#fff', color: 'var(--gt-navy-900)', borderRadius: 10, fontWeight: 600, border: '1px solid var(--gt-slate-200)', textDecoration: 'none' }}>
          <DollarSign size={20} /> Budget & Expenses
        </Link>
        <Link href={`/trips/${trip.id}/calendar`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', background: '#fff', color: 'var(--gt-navy-900)', borderRadius: 10, fontWeight: 600, border: '1px solid var(--gt-slate-200)', textDecoration: 'none' }}>
          <Calendar size={20} /> Timeline
        </Link>
      </div>

      {/* Stops */}
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--gt-slate-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Destinations ({trip._count.stops})</h3>
          <Link href={`/trips/${trip.id}/builder`} style={{ fontSize: '0.875rem', color: 'var(--gt-primary)', fontWeight: 500 }}>Manage →</Link>
        </div>
        <div style={{ padding: '16px 0' }}>
          {trip.stops.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--gt-slate-500)' }}>
              No destinations added yet.{' '}
              <Link href={`/trips/${trip.id}/builder`} style={{ color: 'var(--gt-primary)', fontWeight: 500 }}>Add your first stop →</Link>
            </div>
          ) : (
            trip.stops.map((stop, idx) => (
              <div key={stop.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', borderBottom: idx < trip.stops.length - 1 ? '1px solid var(--gt-slate-100)' : 'none' }}>
                <div style={{ width: 48, height: 48, borderRadius: 8, background: stop.city.imageUrl ? `url(${stop.city.imageUrl}) center/cover` : 'var(--gt-slate-200)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{stop.city.name}, {stop.city.country}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--gt-slate-500)' }}>
                    {formatDate(stop.arrivalDate)} — {formatDate(stop.departureDate)} ·{' '}
                    {Math.max(1, Math.ceil((new Date(stop.departureDate).getTime() - new Date(stop.arrivalDate).getTime()) / 86400000))} days
                  </div>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gt-slate-400)' }}>Stop {idx + 1}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Budget Summary */}
      {trip.budgetCents && (
        <div style={{ marginTop: 24, background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gt-slate-500)', marginBottom: 4 }}>Trip Budget</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--gt-navy-900)' }}>
                {centsToAmount(trip.budgetCents)} {trip.currency}
              </div>
            </div>
            <Link href={`/trips/${trip.id}/budget`} style={{ padding: '8px 16px', background: 'var(--gt-slate-50)', border: '1px solid var(--gt-slate-200)', borderRadius: 8, color: 'var(--gt-slate-700)', fontWeight: 500, fontSize: '0.875rem', textDecoration: 'none' }}>
              View Breakdown →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
