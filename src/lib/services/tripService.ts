import {
  createTrip,
  updateTrip,
  deleteTrip,
  getTripById,
  listUserTrips,
  getUserTripStats,
  getTripWithStops,
  type CreateTripData,
  type UpdateTripData,
  type TripListOptions,
} from '@/lib/repositories/tripRepository'
import type { Trip } from '@prisma/client'

import { budgetToCents } from '@/lib/utils'

// ============================================================
// SERVICE FUNCTIONS
// ============================================================

export interface CreateTripInput {
  userId: string
  name: string
  description?: string
  coverImage?: string
  startDate: string // ISO date string YYYY-MM-DD
  endDate: string
  budgetAmount?: string // decimal string
  currency: string
}

export type ServiceResult<T> = {
  success: true
  data: T
} | {
  success: false
  error: {
    code: string
    message: string
    fieldErrors?: Record<string, string[]>
  }
}

/**
 * Create a new trip for a user.
 * Validates dates, converts budget, delegates to repository.
 */
export async function createTripService(input: CreateTripInput): Promise<ServiceResult<Trip>> {
  const start = new Date(input.startDate)
  const end = new Date(input.endDate)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return {
      success: false,
      error: { code: 'INVALID_DATE', message: 'Invalid date format.' },
    }
  }
  if (end < start) {
    return {
      success: false,
      error: {
        code: 'INVALID_DATE_RANGE',
        message: 'End date must be on or after the start date.',
        fieldErrors: { endDate: ['End date must be on or after the start date'] },
      },
    }
  }

  const data: CreateTripData = {
    userId: input.userId,
    name: input.name,
    description: input.description,
    coverImage: input.coverImage,
    startDate: start,
    endDate: end,
    budgetCents: budgetToCents(input.budgetAmount),
    currency: input.currency,
  }

  try {
    const trip = await createTrip(data)
    return { success: true, data: trip }
  } catch {
    return {
      success: false,
      error: { code: 'CREATE_FAILED', message: 'Failed to create trip. Please try again.' },
    }
  }
}

/**
 * Delete a trip, verifying ownership first.
 */
export async function deleteTripService(
  tripId: string,
  userId: string
): Promise<ServiceResult<null>> {
  const trip = await getTripById(tripId)
  if (!trip) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found.' } }
  }
  if (trip.userId !== userId) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'You do not own this trip.' } }
  }
  try {
    await deleteTrip(tripId)
    return { success: true, data: null }
  } catch {
    return {
      success: false,
      error: { code: 'DELETE_FAILED', message: 'Failed to delete trip. Please try again.' },
    }
  }
}

/**
 * Update a trip, verifying ownership first.
 */
export async function updateTripService(
  tripId: string,
  userId: string,
  data: UpdateTripData
): Promise<ServiceResult<Trip>> {
  const trip = await getTripById(tripId)
  if (!trip) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found.' } }
  }
  if (trip.userId !== userId) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'You do not own this trip.' } }
  }
  const updated = await updateTrip(tripId, data)
  return { success: true, data: updated }
}

// Re-export repository queries for use in server components/actions
export {
  listUserTrips,
  getUserTripStats,
  getTripWithStops,
  getTripById,
  type TripListOptions,
}
