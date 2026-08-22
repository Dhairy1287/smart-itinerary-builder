import React from 'react';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import AdminClient from './AdminClient';

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') redirect('/dashboard');

  const usersCount = await prisma.user.count();
  const tripsCount = await prisma.trip.count();
  const popularCities = await prisma.city.findMany({
    where: { popular: true },
    take: 5
  });
  
  return <AdminClient stats={{ users: usersCount, trips: tripsCount }} popularCities={popularCities} />;
}
