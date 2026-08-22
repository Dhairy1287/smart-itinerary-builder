import {
  createStop,
  updateStop,
  deleteStop,
  getStopById,
  getStopsByTripId,
  getMaxStopOrder,
  reorderStops,
  type TripStopWithCity,
} from '@/lib/repositories/tripStopRepository'
import { getTripById } from '@/lib/repositories/tripRepository'
import type { ServiceResult } from './tripService'

// ============================================================
// VALIDATION HELPERS
// ============================================================

/**
 * Validate that stop dates are within the trip's date range.
 * Returns an error message string, or null if valid.
 */
function validateStopDates(
  arrivalDate: Date,
  departureDate: Date,
  tripStart: Date,
  tripEnd: Date
): string | null {
  if (departureDate < arrivalDate) {
    return 'Departure date must be on or after the arrival date.'
  }
  if (arrivalDate < tripStart) {
    return 'Arrival date cannot be before the trip start date.'
  }
  if (departureDate > tripEnd) {
    return 'Departure date cannot be after the trip end date.'
  }
  return null
}

// ============================================================
// SERVICE FUNCTIONS
// ============================================================

export interface AddStopInput {
  tripId: string
  userId: string
  cityId: string
  arrivalDate: string
  departureDate: string
}

export async function addStopService(input: AddStopInput): Promise<ServiceResult<TripStopWithCity>> {
  const trip = await getTripById(input.tripId)
  if (!trip) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found.' } }
  }
  if (trip.userId !== input.userId) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'You do not own this trip.' } }
  }

  const arrival = new Date(input.arrivalDate)
  const departure = new Date(input.departureDate)

  if (isNaN(arrival.getTime()) || isNaN(departure.getTime())) {
    return { success: false, error: { code: 'INVALID_DATE', message: 'Invalid date format.' } }
  }

  const dateError = validateStopDates(arrival, departure, trip.startDate, trip.endDate)
  if (dateError) {
    return { success: false, error: { code: 'INVALID_STOP_DATES', message: dateError } }
  }

  const maxOrder = await getMaxStopOrder(input.tripId)
  const stop = await createStop({
    tripId: input.tripId,
    cityId: input.cityId,
    arrivalDate: arrival,
    departureDate: departure,
    order: maxOrder + 1,
  })

  return { success: true, data: stop }
}

export interface UpdateStopInput {
  stopId: string
  tripId: string
  userId: string
  cityId?: string
  arrivalDate?: string
  departureDate?: string
}

export async function updateStopService(input: UpdateStopInput): Promise<ServiceResult<TripStopWithCity>> {
  const trip = await getTripById(input.tripId)
  if (!trip) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found.' } }
  }
  if (trip.userId !== input.userId) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'You do not own this trip.' } }
  }

  const existingStop = await getStopById(input.stopId)
  if (!existingStop || existingStop.tripId !== input.tripId) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Stop not found.' } }
  }

  const arrival = input.arrivalDate ? new Date(input.arrivalDate) : existingStop.arrivalDate
  const departure = input.departureDate ? new Date(input.departureDate) : existingStop.departureDate

  if (isNaN(arrival.getTime()) || isNaN(departure.getTime())) {
    return { success: false, error: { code: 'INVALID_DATE', message: 'Invalid date format.' } }
  }

  const dateError = validateStopDates(arrival, departure, trip.startDate, trip.endDate)
  if (dateError) {
    return { success: false, error: { code: 'INVALID_STOP_DATES', message: dateError } }
  }

  const updated = await updateStop(input.stopId, {
    ...(input.cityId ? { cityId: input.cityId } : {}),
    arrivalDate: arrival,
    departureDate: departure,
  })

  return { success: true, data: updated }
}

export interface DeleteStopInput {
  stopId: string
  tripId: string
  userId: string
}

export async function deleteStopService(input: DeleteStopInput): Promise<ServiceResult<null>> {
  const trip = await getTripById(input.tripId)
  if (!trip) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found.' } }
  }
  if (trip.userId !== input.userId) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'You do not own this trip.' } }
  }

  const stop = await getStopById(input.stopId)
  if (!stop || stop.tripId !== input.tripId) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Stop not found.' } }
  }

  await deleteStop(input.stopId)
  return { success: true, data: null }
}

export interface ReorderStopsInput {
  tripId: string
  userId: string
  stops: Array<{ id: string; order: number }>
}

export async function reorderStopsService(input: ReorderStopsInput): Promise<ServiceResult<null>> {
  const trip = await getTripById(input.tripId)
  if (!trip) {
    return { success: false, error: { code: 'NOT_FOUND', message: 'Trip not found.' } }
  }
  if (trip.userId !== input.userId) {
    return { success: false, error: { code: 'FORBIDDEN', message: 'You do not own this trip.' } }
  }

  await reorderStops(input.tripId, input.stops)
  return { success: true, data: null }
}

// Re-export for convenience
export { getStopsByTripId, type TripStopWithCity }
