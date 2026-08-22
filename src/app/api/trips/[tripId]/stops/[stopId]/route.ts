import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { updateStopService, deleteStopService } from '@/lib/services/tripStopService';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ tripId: string; stopId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } },
        { status: 401 }
      );
    }

    const { tripId, stopId } = await params;
    const body = await request.json();

    const result = await updateStopService({
      stopId,
      tripId,
      userId: session.user.id,
      ...body,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tripId: string; stopId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } },
        { status: 401 }
      );
    }

    const { tripId, stopId } = await params;

    const result = await deleteStopService({
      stopId,
      tripId,
      userId: session.user.id,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}
