import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { tripId } = await request.json();
    if (!tripId) return NextResponse.json({ error: 'tripId is required' }, { status: 400 });

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: session.user.id },
    });
    if (!trip) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });

    // Check if link already exists
    let link = await prisma.sharedItineraryLink.findFirst({
      where: { tripId }
    });

    if (!link) {
      const token = randomBytes(16).toString('hex');
      link = await prisma.sharedItineraryLink.create({
        data: { tripId, token }
      });
    }

    return NextResponse.json({ success: true, data: { token: link.token } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
