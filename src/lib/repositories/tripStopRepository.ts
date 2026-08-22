import { prisma } from '@/lib/prisma'
import type { TripStop } from '@prisma/client'

// ============================================================
// TYPES
// ============================================================

export type TripStopWithCity = TripStop & {
  city: {
    id: string
    name: string
    country: string
    countryCode: string
    imageUrl: string | null
    timezone: string | null
  }
}

// ============================================================
// QUERIES
// ============================================================

/**
 * Get all stops for a trip, ordered by the `order` field.
 * Does NOT check ownership — caller must verify.
 */
export async function getStopsByTripId(tripId: string): Promise<TripStopWithCity[]> {
  return prisma.tripStop.findMany({
    where: { tripId },
    include: {
      city: {
        select: {
          id: true,
          name: true,
          country: true,
          countryCode: true,
          imageUrl: true,
          timezone: true,
        },
      },
    },
    orderBy: { order: 'asc' },
  }) as Promise<TripStopWithCity[]>
}

/**
 * Get a single stop by ID (no ownership check).
 */
export async function getStopById(stopId: string): Promise<TripStop | null> {
  return prisma.tripStop.findUnique({ where: { id: stopId } })
}

/**
 * Get the maximum `order` value for stops in a trip (for appending new stops).
 */
export async function getMaxStopOrder(tripId: string): Promise<number> {
  const result = await prisma.tripStop.aggregate({
    where: { tripId },
    _max: { order: true },
  })
  return result._max.order ?? -1
}

// ============================================================
// MUTATIONS
// ============================================================

export interface CreateStopData {
  tripId: string
  cityId: string
  arrivalDate: Date
  departureDate: Date
  order: number
}

export async function createStop(data: CreateStopData): Promise<TripStopWithCity> {
  return prisma.tripStop.create({
    data,
    include: {
      city: {
        select: {
          id: true,
          name: true,
          country: true,
          countryCode: true,
          imageUrl: true,
          timezone: true,
        },
      },
    },
  }) as Promise<TripStopWithCity>
}

export interface UpdateStopData {
  cityId?: string
  arrivalDate?: Date
  departureDate?: Date
}

export async function updateStop(stopId: string, data: UpdateStopData): Promise<TripStopWithCity> {
  return prisma.tripStop.update({
    where: { id: stopId },
    data,
    include: {
      city: {
        select: {
          id: true,
          name: true,
          country: true,
          countryCode: true,
          imageUrl: true,
          timezone: true,
        },
      },
    },
  }) as Promise<TripStopWithCity>
}

export async function deleteStop(stopId: string): Promise<void> {
  await prisma.tripStop.delete({ where: { id: stopId } })
}

/**
 * Reorder stops in a single transaction.
 * Accepts an array of {id, order} pairs and applies them atomically.
 * Uses a temporary high-offset approach to avoid unique constraint violations
 * during intermediate states.
 */
export async function reorderStops(
  tripId: string,
  orderedIds: Array<{ id: string; order: number }>
): Promise<void> {
  const OFFSET = 10000 // Temporary offset to avoid unique constraint collisions

  await prisma.$transaction([
    // Phase 1: move all to high offsets
    ...orderedIds.map(({ id, order }) =>
      prisma.tripStop.update({
        where: { id, tripId },
        data: { order: order + OFFSET },
      })
    ),
    // Phase 2: set final values
    ...orderedIds.map(({ id, order }) =>
      prisma.tripStop.update({
        where: { id, tripId },
        data: { order },
      })
    ),
  ])
}
