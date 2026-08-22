import { NextResponse } from 'next/server';
import { addItineraryActivity, getItineraryActivities } from '@/lib/repositories/activityRepository';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, context: { params: Promise<{ tripId: string }> }) {
  try {
    const { tripId } = await context.params;
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const trip = await prisma.trip.findFirst({
      where: { id: tripId, userId: session.user.id },
      include: { stops: true },
    });
    if (!trip) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const stopIds = trip.stops.map(s => s.id);
    const activities = await prisma.itineraryActivity.findMany({
      where: { tripStopId: { in: stopIds } },
      orderBy: [{ date: 'asc' }, { order: 'asc' }],
    });

    return NextResponse.json({ success: true, data: activities });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ tripId: string }> }) {
  try {
    const { tripId } = await context.params;
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { tripStopId, activityId, name, description, category, date, startTime, durationMinutes, costCents, notes, order } = body;

    // Verify trip ownership implicitly by checking stop
    const stop = await prisma.tripStop.findFirst({
      where: { id: tripStopId, trip: { id: tripId, userId: session.user.id } }
    });
    if (!stop) return NextResponse.json({ error: 'Stop not found or unauthorized' }, { status: 403 });

    const activity = await addItineraryActivity({
      tripStopId, activityId, name, description, category,
      date: new Date(date), startTime, durationMinutes, costCents, notes, order: order || 0
    });

    return NextResponse.json({ success: true, data: activity });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
