import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { reorderSchema } from '@/lib/validations';
import { reorderStopsService } from '@/lib/services/tripStopService';

export async function PATCH(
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
    const body = await request.json();
    const validatedData = reorderSchema.parse(body);

    const result = await reorderStopsService({
      tripId,
      userId: session.user.id,
      stops: validatedData.stops,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid data', fieldErrors: error.flatten().fieldErrors } },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}
