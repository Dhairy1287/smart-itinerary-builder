'use client'

import React from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Copy } from 'lucide-react';

export default function ShareClient({ trip }: { trip: any }) {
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
      <header style={{ marginBottom: 40, textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 16px', color: 'var(--gt-navy-900)' }}>{trip.name}</h1>
        {trip.description && <p style={{ fontSize: '1.125rem', color: 'var(--gt-slate-600)', marginBottom: 24 }}>{trip.description}</p>}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'var(--gt-slate-500)' }}>
          <span>Curated by {trip.user.firstName} {trip.user.lastName}</span>
        </div>
        <div style={{ marginTop: 24 }}>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', background: 'var(--gt-primary)', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
            <Copy size={18} /> Copy Trip to My Account
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        {sortedDates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: 8 }}>Empty Itinerary</h3>
            <p style={{ color: 'var(--gt-slate-500)', margin: 0 }}>There are no activities planned for this trip yet.</p>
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
