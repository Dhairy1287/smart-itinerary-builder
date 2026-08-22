'use client'

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';

export default function CalendarClient({ trip }: { trip: any }) {
  // Simple timeline view grouped by day
  const timeline: Record<string, any[]> = {};
  
  trip.stops.forEach((stop: any) => {
    stop.activities.forEach((act: any) => {
      const d = new Date(act.date).toLocaleDateString();
      if (!timeline[d]) timeline[d] = [];
      timeline[d].push({ ...act, city: stop.city.name });
    });
  });

  const sortedDates = Object.keys(timeline).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
      <header style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href={`/trips/${trip.id}`} style={{ color: 'var(--gt-slate-500)', padding: 8, background: '#fff', borderRadius: 8, border: '1px solid var(--gt-slate-200)' }}>
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 4px', color: 'var(--gt-navy-900)' }}>Timeline: {trip.name}</h1>
          <p style={{ margin: 0, color: 'var(--gt-slate-500)' }}>Your full itinerary timeline.</p>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {sortedDates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, background: '#fff', borderRadius: 12 }}>
            <CalendarIcon size={48} style={{ color: 'var(--gt-slate-300)', margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.125rem', marginBottom: 8 }}>No activities yet</h3>
            <p style={{ color: 'var(--gt-slate-500)', marginBottom: 24 }}>Add some activities to your itinerary builder first.</p>
            <Link href={`/trips/${trip.id}/builder`} style={{ padding: '10px 20px', background: 'var(--gt-primary)', color: '#fff', borderRadius: 8, fontWeight: 500, textDecoration: 'none' }}>
              Go to Builder
            </Link>
          </div>
        ) : (
          sortedDates.map(date => (
            <div key={date} style={{ background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)', overflow: 'hidden' }}>
              <div style={{ padding: '16px 24px', background: 'var(--gt-slate-50)', borderBottom: '1px solid var(--gt-slate-200)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <CalendarIcon size={18} style={{ color: 'var(--gt-primary)' }} />
                <h3 style={{ margin: 0, fontSize: '1.125rem' }}>{date}</h3>
              </div>
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {timeline[date].map(act => (
                  <div key={act.id} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 80, color: 'var(--gt-slate-500)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 6, paddingTop: 2 }}>
                      <Clock size={14} />
                      {act.startTime || 'Anytime'}
                    </div>
                    <div style={{ flex: 1, padding: 16, background: 'var(--gt-slate-50)', borderRadius: 8, border: '1px solid var(--gt-slate-100)' }}>
                      <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 600 }}>{act.name || act.activity?.name || 'Unnamed Activity'}</h4>
                      <div style={{ display: 'flex', gap: 12, fontSize: '0.8125rem', color: 'var(--gt-slate-500)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {act.city}</span>
                        {act.durationMinutes && <span>{Math.round(act.durationMinutes / 60)}h {act.durationMinutes % 60}m</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
