import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getTripById } from '@/lib/repositories/tripRepository';
import { getStopsByTripId } from '@/lib/repositories/tripStopRepository';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ tripId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } },
        { status: 401 }
      );
    }

    const { tripId } = await params;
    const trip = await getTripById(tripId);

    if (!trip) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found' } },
        { status: 404 }
      );
    }

    if (trip.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You do not have access to this trip' } },
        { status: 403 }
      );
    }

    const stops = await getStopsByTripId(tripId);

    return NextResponse.json({ success: true, data: stops });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}
