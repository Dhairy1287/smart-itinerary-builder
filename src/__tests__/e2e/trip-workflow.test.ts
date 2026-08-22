import { createTripAction, deleteTripAction } from '@/lib/actions/tripActions'
import { addStopAction, reorderStopsAction } from '@/lib/actions/tripStopActions'
import * as tripService from '@/lib/services/tripService'
import * as tripStopService from '@/lib/services/tripStopService'

jest.mock('@/lib/auth', () => ({
  auth: jest.fn().mockResolvedValue({ user: { id: 'u1' } })
}))
jest.mock('@/lib/storage')
jest.mock('@/lib/services/tripService')
jest.mock('@/lib/services/tripStopService')

describe('Trip Workflow', () => {
  it('creates trip, adds stops, and reorders them', async () => {
    jest.mocked(tripService.createTripService).mockResolvedValue({ success: true, data: { id: 't1' } as any })
    jest.mocked(tripStopService.addStopService).mockResolvedValueOnce({ success: true, data: { id: 's1' } as any })
    jest.mocked(tripStopService.addStopService).mockResolvedValueOnce({ success: true, data: { id: 's2' } as any })
    jest.mocked(tripStopService.reorderStopsService).mockResolvedValue({ success: true, data: null })

    // 1. Create Trip
    const formData = new FormData()
    formData.append('name', 'Europe Trip')
    formData.append('startDate', '2026-05-01')
    formData.append('endDate', '2026-05-15')
    formData.append('currency', 'EUR')
    
    const createRes = await createTripAction(formData)
    expect(createRes.success).toBe(true)
    const tripId = (createRes.success && createRes.data) ? createRes.data.id : ''
    
    // 2. Add Stops
    const stop1Res = await addStopAction({ tripId, cityId: 'c1', arrivalDate: '2026-05-01', departureDate: '2026-05-05' })
    const stop2Res = await addStopAction({ tripId, cityId: 'c2', arrivalDate: '2026-05-05', departureDate: '2026-05-10' })
    expect(stop1Res.success).toBe(true)
    expect(stop2Res.success).toBe(true)
    
    // 3. Reorder Stops
    const stops = [
      { id: 's2', order: 0 },
      { id: 's1', order: 1 }
    ]
    const reorderRes = await reorderStopsAction({ tripId, stops })
    expect(reorderRes.success).toBe(true)
    expect(tripStopService.reorderStopsService).toHaveBeenCalledWith({
      tripId,
      userId: 'u1',
      stops
    })
  })
})
