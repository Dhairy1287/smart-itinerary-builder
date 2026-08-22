'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, Plus, Trash2, DollarSign } from 'lucide-react';
import { centsToAmount } from '@/lib/utils';

export default function BudgetClient({ tripId, tripName, budget, currency }: { tripId: string, tripName: string, budget: number, currency: string }) {
  const [data, setData] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    fetchExpenses();
  }, [tripId]);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/trips/${tripId}/budget`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchExpenses = async () => {
    try {
      const res = await fetch(`/api/trips/${tripId}/expenses`);
      const json = await res.json();
      if (json.success) setExpenses(json.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const category = fd.get('category');
    const amount = Number(fd.get('amount'));
    const date = fd.get('date');
    const notes = fd.get('notes');

    await fetch(`/api/trips/${tripId}/expenses`, {
      method: 'POST',
      body: JSON.stringify({ category, amountCents: amount * 100, currency, date, notes }),
      headers: { 'Content-Type': 'application/json' }
    });
    fetchData();
    fetchExpenses();
    (e.target as HTMLFormElement).reset();
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading budget...</div>;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
      <header style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href={`/trips/${tripId}`} style={{ color: 'var(--gt-slate-500)', padding: 8, background: '#fff', borderRadius: 8, border: '1px solid var(--gt-slate-200)' }}>
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 4px', color: 'var(--gt-navy-900)' }}>Budget: {tripName}</h1>
          <p style={{ margin: 0, color: 'var(--gt-slate-500)' }}>Track expenses and manage your budget.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 40 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--gt-slate-200)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1.125rem' }}>Overview</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ color: 'var(--gt-slate-500)' }}>Estimated Total</span>
            <span style={{ fontWeight: 600 }}>{centsToAmount(data?.estimatedTotal || 0)} {currency}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ color: 'var(--gt-slate-500)' }}>Budget limit</span>
            <span style={{ fontWeight: 600 }}>{centsToAmount(budget)} {currency}</span>
          </div>
          <hr style={{ borderTop: '1px solid var(--gt-slate-200)', margin: '16px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', color: (data?.remaining || 0) < 0 ? 'red' : 'green' }}>
            <span>Remaining</span>
            <span style={{ fontWeight: 700 }}>{centsToAmount(data?.remaining || 0)} {currency}</span>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 24, border: '1px solid var(--gt-slate-200)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1.125rem' }}>Add Expense</h3>
          <form onSubmit={addExpense} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input name="category" placeholder="Category (e.g. Transport, Meal)" required style={{ padding: '8px 12px', border: '1px solid var(--gt-slate-300)', borderRadius: 6 }} />
              <input name="amount" type="number" step="0.01" placeholder="Amount" required style={{ padding: '8px 12px', border: '1px solid var(--gt-slate-300)', borderRadius: 6 }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input name="date" type="date" required style={{ padding: '8px 12px', border: '1px solid var(--gt-slate-300)', borderRadius: 6 }} />
              <input name="notes" placeholder="Notes (optional)" style={{ padding: '8px 12px', border: '1px solid var(--gt-slate-300)', borderRadius: 6 }} />
            </div>
            <button type="submit" style={{ padding: '10px', background: 'var(--gt-primary)', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}>
              Add Expense
            </button>
          </form>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--gt-slate-200)' }}>
          <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Expense Log</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--gt-slate-50)', textAlign: 'left', fontSize: '0.875rem', color: 'var(--gt-slate-500)' }}>
              <th style={{ padding: '12px 24px', fontWeight: 500 }}>Date</th>
              <th style={{ padding: '12px 24px', fontWeight: 500 }}>Category</th>
              <th style={{ padding: '12px 24px', fontWeight: 500 }}>Notes</th>
              <th style={{ padding: '12px 24px', fontWeight: 500, textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--gt-slate-500)' }}>No expenses recorded yet.</td>
              </tr>
            ) : (
              expenses.map(exp => (
                <tr key={exp.id} style={{ borderBottom: '1px solid var(--gt-slate-100)' }}>
                  <td style={{ padding: '16px 24px' }}>{new Date(exp.date).toLocaleDateString()}</td>
                  <td style={{ padding: '16px 24px' }}>{exp.category}</td>
                  <td style={{ padding: '16px 24px', color: 'var(--gt-slate-500)' }}>{exp.notes || '-'}</td>
                  <td style={{ padding: '16px 24px', textAlign: 'right', fontWeight: 500 }}>{centsToAmount(exp.amountCents)} {exp.currency}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
