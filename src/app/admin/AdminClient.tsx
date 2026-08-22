'use client'

import React from 'react';
import Link from 'next/link';
import { Users, Map, MapPin, ChevronLeft } from 'lucide-react';

export default function AdminClient({ stats, popularCities }: { stats: any, popularCities: any[] }) {
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
      <header style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href="/dashboard" style={{ color: 'var(--gt-slate-500)', padding: 8, background: '#fff', borderRadius: 8, border: '1px solid var(--gt-slate-200)' }}>
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 4px', color: 'var(--gt-navy-900)' }}>Admin Dashboard</h1>
          <p style={{ margin: 0, color: 'var(--gt-slate-500)' }}>Platform overview and analytics.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 40 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--gt-slate-200)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--gt-primary-50)', color: 'var(--gt-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Total Users</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--gt-navy-900)' }}>{stats.users}</div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--gt-slate-200)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--gt-green-50)', color: 'var(--gt-green-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Map size={20} />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Total Trips</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--gt-navy-900)' }}>{stats.trips}</div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--gt-slate-200)' }}>
          <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Popular Cities</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--gt-slate-50)', textAlign: 'left', fontSize: '0.875rem', color: 'var(--gt-slate-500)' }}>
              <th style={{ padding: '12px 24px', fontWeight: 500 }}>City</th>
              <th style={{ padding: '12px 24px', fontWeight: 500 }}>Country</th>
            </tr>
          </thead>
          <tbody>
            {popularCities.map(city => (
              <tr key={city.id} style={{ borderBottom: '1px solid var(--gt-slate-100)' }}>
                <td style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={16} style={{ color: 'var(--gt-slate-400)' }} /> {city.name}
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--gt-slate-500)' }}>{city.country}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
