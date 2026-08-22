import { NextResponse } from 'next/server';
import { searchCities, getPopularCities } from '@/lib/repositories/cityRepository';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');

    let cities;
    if (q) {
      cities = await searchCities(q);
    } else {
      cities = await getPopularCities();
    }

    return NextResponse.json({ success: true, data: cities });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: error.message || 'Something went wrong' } },
      { status: 500 }
    );
  }
}
