import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import BudgetClient from './BudgetClient';

export default async function BudgetPage({ params }: { params: { tripId: string } }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
  });

  if (!trip) redirect('/dashboard');

  return <BudgetClient tripId={params.tripId} tripName={trip.name} budget={trip.budgetCents || 0} currency={trip.currency} />;
}
