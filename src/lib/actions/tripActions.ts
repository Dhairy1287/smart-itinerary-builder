'use server'

import { auth } from '@/lib/auth'
import { tripSchema } from '@/lib/validations'
import { createTripService, updateTripService, deleteTripService } from '@/lib/services/tripService'
import { uploadTripCoverImage } from '@/lib/storage'

export async function createTripAction(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  const data = {
    name: formData.get('name') as string,
    description: formData.get('description') as string | null,
    startDate: formData.get('startDate') as string,
    endDate: formData.get('endDate') as string,
    currency: formData.get('currency') as string | null,
    budgetAmount: formData.get('budgetAmount') ? Number(formData.get('budgetAmount')) : null,
  }

  const validated = tripSchema.safeParse(data)
  if (!validated.success) {
    return { 
      success: false, 
      error: { code: 'VALIDATION_ERROR', message: 'Invalid data', fieldErrors: validated.error.flatten().fieldErrors } 
    }
  }

  const coverImageFile = formData.get('coverImage') as File | null
  let coverImageUrl = undefined

  if (coverImageFile && coverImageFile.size > 0) {
    try {
      const uploadResult = await uploadTripCoverImage(coverImageFile)
      coverImageUrl = uploadResult.url
    } catch (e) {
      return { success: false, error: { code: 'UPLOAD_ERROR', message: 'Failed to upload cover image' } }
    }
  }

  try {
    const result = await createTripService({
      ...validated.data,
      userId: session.user.id,
      coverImage: coverImageUrl,
    })
    if (result.success) return { success: true, data: { id: result.data.id } }
    return result
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}

export async function updateTripAction(tripId: string, formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  const data = {
    name: formData.get('name') as string,
    description: formData.get('description') as string | null,
    startDate: formData.get('startDate') as string,
    endDate: formData.get('endDate') as string,
    currency: formData.get('currency') as string | null,
    budgetAmount: formData.get('budgetAmount') ? Number(formData.get('budgetAmount')) : null,
  }

  const validated = tripSchema.safeParse(data)
  if (!validated.success) {
    return { 
      success: false, 
      error: { code: 'VALIDATION_ERROR', message: 'Invalid data', fieldErrors: validated.error.flatten().fieldErrors } 
    }
  }

  const coverImageFile = formData.get('coverImage') as File | null
  let coverImageUrl = undefined

  if (coverImageFile && coverImageFile.size > 0) {
    try {
      const uploadResult = await uploadTripCoverImage(coverImageFile)
      coverImageUrl = uploadResult.url
    } catch (e) {
      return { success: false, error: { code: 'UPLOAD_ERROR', message: 'Failed to upload cover image' } }
    }
  }

  try {
    const dataForUpdate: any = {
      name: validated.data.name,
      description: validated.data.description,
      currency: validated.data.currency,
    }
    if (validated.data.startDate) dataForUpdate.startDate = new Date(validated.data.startDate)
    if (validated.data.endDate) dataForUpdate.endDate = new Date(validated.data.endDate)
    if (validated.data.budgetAmount) {
       const parsed = parseFloat(validated.data.budgetAmount)
       dataForUpdate.budgetCents = !isNaN(parsed) ? Math.round(parsed * 100) : null
    }
    if (coverImageUrl) dataForUpdate.coverImage = coverImageUrl

    const result = await updateTripService(tripId, session.user.id, dataForUpdate)
    if (result.success) return { success: true, data: { id: result.data.id } }
    return result
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}

export async function deleteTripAction(tripId: string) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, error: { code: 'UNAUTHORIZED', message: 'Please sign in' } }
  }

  try {
    await deleteTripService(tripId, session.user.id)
    return { success: true, data: null }
  } catch (error: any) {
    return { success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }
  }
}
