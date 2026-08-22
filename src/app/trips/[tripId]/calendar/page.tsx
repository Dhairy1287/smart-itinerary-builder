import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import CalendarClient from './CalendarClient';

export default async function CalendarPage({ params }: { params: { tripId: string } }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
    include: {
      stops: {
        include: {
          city: true,
          activities: {
            include: { activity: true },
            orderBy: [{ date: 'asc' }, { order: 'asc' }]
          }
        }
      }
    }
  });

  if (!trip) redirect('/dashboard');

  return <CalendarClient trip={trip} />;
}
