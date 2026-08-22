import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { listUserTrips } from '@/lib/repositories/tripRepository';

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const status = (searchParams.get('status') as any) || undefined;
    const sortBy = (searchParams.get('sortBy') as 'startDate' | 'name' | 'createdAt') || undefined;
    const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined;
    const page = searchParams.get('page') ? parseInt(searchParams.get('page')!, 10) : undefined;
    const pageSize = searchParams.get('pageSize') ? parseInt(searchParams.get('pageSize')!, 10) : undefined;

    const result = await listUserTrips({
      userId: session.user.id,
      search,
      status,
      sortBy,
      sortOrder,
      page,
      pageSize,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}
