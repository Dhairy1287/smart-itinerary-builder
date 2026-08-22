import { prisma } from '../prisma';

export async function searchActivities(cityId: string, q?: string, category?: string) {
  const where: any = { cityId };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (category) {
    where.category = category;
  }
  return prisma.activity.findMany({
    where,
    orderBy: { rating: 'desc' },
    take: 50,
  });
}

export async function addItineraryActivity(data: {
  tripStopId: string;
  activityId?: string;
  name?: string;
  description?: string;
  category?: string;
  date: Date;
  startTime?: string;
  durationMinutes?: number;
  costCents?: number;
  notes?: string;
  order: number;
}) {
  return prisma.itineraryActivity.create({ data });
}

export async function getItineraryActivities(tripStopId: string) {
  return prisma.itineraryActivity.findMany({
    where: { tripStopId },
    orderBy: [{ date: 'asc' }, { order: 'asc' }],
    include: { activity: true },
  });
}
