import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, context: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await context.params;

    const link = await prisma.sharedItineraryLink.findUnique({
      where: { token },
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
      return NextResponse.json({ error: 'Invalid or expired share link' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: link.trip });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
