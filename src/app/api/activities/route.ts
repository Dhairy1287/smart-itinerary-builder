import { NextResponse } from 'next/server';
import { searchActivities } from '@/lib/repositories/activityRepository';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const cityId = searchParams.get('cityId');
    const q = searchParams.get('q');
    const category = searchParams.get('category');

    if (!cityId) {
      return NextResponse.json({ success: false, error: 'cityId is required' }, { status: 400 });
    }

    const activities = await searchActivities(cityId, q || undefined, category || undefined);
    return NextResponse.json({ success: true, data: activities });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}
