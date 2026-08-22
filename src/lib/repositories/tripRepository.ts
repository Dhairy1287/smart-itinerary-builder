import { prisma } from '@/lib/prisma'
import type { Trip, TripStatus, Prisma } from '@prisma/client'

// ============================================================
// TYPES
// ============================================================

export interface TripListOptions {
  userId: string
  search?: string
  status?: TripStatus
  sortBy?: 'startDate' | 'name' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
  page?: number
  pageSize?: number
}

export interface TripListResult {
  trips: TripWithCounts[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type TripWithCounts = Trip & {
  _count: {
    stops: number
  }
}

export type TripWithStops = Trip & {
  stops: Array<{
    id: string
    cityId: string
    arrivalDate: Date
    departureDate: Date
    order: number
    city: {
      id: string
      name: string
      country: string
      countryCode: string
      imageUrl: string | null
    }
  }>
  _count: {
    stops: number
  }
}

// ============================================================
// QUERIES
// ============================================================

/**
 * List trips for a user with pagination, search, filter, and sort.
 * Always scoped to the given userId.
 */
export async function listUserTrips(options: TripListOptions): Promise<TripListResult> {
  const {
    userId,
    search,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    pageSize = 12,
  } = options

  const where: Prisma.TripWhereInput = {
    userId,
    ...(search
      ? { name: { contains: search, mode: 'insensitive' as Prisma.QueryMode } }
      : {}),
    ...(status ? { status } : {}),
  }

  const [trips, total] = await prisma.$transaction([
    prisma.trip.findMany({
      where,
      include: { _count: { select: { stops: true } } },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.trip.count({ where }),
  ])

  return {
    trips: trips as TripWithCounts[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

/**
 * Get a single trip with all stops + city details.
 * Does NOT verify ownership — caller must check userId.
 */
export async function getTripWithStops(tripId: string): Promise<TripWithStops | null> {
  return prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      _count: { select: { stops: true } },
      stops: {
        include: {
          city: {
            select: {
              id: true,
              name: true,
              country: true,
              countryCode: true,
              imageUrl: true,
            },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  }) as Promise<TripWithStops | null>
}

/**
 * Get a lightweight trip record (no stops) for ownership checks.
 */
export async function getTripById(tripId: string): Promise<Trip | null> {
  return prisma.trip.findUnique({ where: { id: tripId } })
}

/**
 * Get dashboard stats for a user.
 */
export async function getUserTripStats(userId: string) {
  const now = new Date()
  const [total, upcoming, recent] = await prisma.$transaction([
    prisma.trip.count({ where: { userId } }),
    prisma.trip.findMany({
      where: { userId, startDate: { gte: now } },
      include: { _count: { select: { stops: true } } },
      orderBy: { startDate: 'asc' },
      take: 3,
    }),
    prisma.trip.findMany({
      where: { userId, endDate: { lt: now } },
      include: { _count: { select: { stops: true } } },
      orderBy: { endDate: 'desc' },
      take: 3,
    }),
  ])

  return { total, upcoming, recent }
}

// ============================================================
// MUTATIONS
// ============================================================

export interface CreateTripData {
  userId: string
  name: string
  description?: string
  coverImage?: string
  startDate: Date
  endDate: Date
  budgetCents?: number
  currency: string
}

export async function createTrip(data: CreateTripData): Promise<Trip> {
  return prisma.trip.create({
    data: {
      userId: data.userId,
      name: data.name,
      description: data.description ?? null,
      coverImage: data.coverImage ?? null,
      startDate: data.startDate,
      endDate: data.endDate,
      budgetCents: data.budgetCents ?? null,
      currency: data.currency,
      status: 'DRAFT',
    },
  })
}

export interface UpdateTripData {
  name?: string
  description?: string
  coverImage?: string | null
  startDate?: Date
  endDate?: Date
  budgetCents?: number | null
  currency?: string
  status?: TripStatus
}

export async function updateTrip(tripId: string, data: UpdateTripData): Promise<Trip> {
  return prisma.trip.update({
    where: { id: tripId },
    data,
  })
}

export async function deleteTrip(tripId: string): Promise<void> {
  await prisma.trip.delete({ where: { id: tripId } })
}
