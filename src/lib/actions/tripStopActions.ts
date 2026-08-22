'use server'

import { auth } from '@/lib/auth'
import { tripStopSchema, reorderSchema } from '@/lib/validations'
import { addStopService, updateStopService, deleteStopService, reorderStopsService } from '@/lib/services/tripStopService'

export async function addStopAction(data: { tripId: string, cityId: string, arrivalDate: string, departureDate: string }) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  const validated = tripStopSchema.safeParse(data)
  if (!validated.success) {
    return { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid data', fieldErrors: validated.error.flatten().fieldErrors } }
  }

  try {
    return await addStopService({ ...validated.data, tripId: data.tripId, userId: session.user.id })
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}

export async function updateStopAction(data: { stopId: string, tripId: string, cityId?: string, arrivalDate?: string, departureDate?: string }) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  try {
    return await updateStopService({ ...data, userId: session.user.id })
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}

export async function deleteStopAction(data: { stopId: string, tripId: string }) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  try {
    await deleteStopService({ ...data, userId: session.user.id })
    return { success: true, data: null }
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}

export async function reorderStopsAction(data: { tripId: string, stops: Array<{id: string, order: number}> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  const validated = reorderSchema.safeParse({ stops: data.stops })
  if (!validated.success) {
    return { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid data', fieldErrors: validated.error.flatten().fieldErrors } }
  }

  try {
    await reorderStopsService({ tripId: data.tripId, stops: validated.data.stops, userId: session.user.id })
    return { success: true, data: null }
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}
