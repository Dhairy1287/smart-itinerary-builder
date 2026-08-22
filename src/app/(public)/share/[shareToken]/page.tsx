import React from 'react';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import ShareClient from './ShareClient';

export default async function SharedTripPage({ params }: { params: { shareToken: string } }) {
  const link = await prisma.sharedItineraryLink.findUnique({
    where: { token: params.shareToken },
    include: {
      trip: {
        include: {
          user: { select: { firstName: true, lastName: true, profileImage: true } },
          stops: {
            include: {
              city: true,
              activities: { include: { activity: true }, orderBy: [{ date: 'asc' }, { order: 'asc' }] }
            }
          }
        }
      }
    }
  });

  if (!link || !link.trip) {
    notFound();
  }

  return <ShareClient trip={link.trip} />;
}
