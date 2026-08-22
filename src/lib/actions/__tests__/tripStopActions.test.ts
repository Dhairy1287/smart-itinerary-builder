import { addStopAction, reorderStopsAction, deleteStopAction } from '../tripStopActions'
import * as tripStopService from '../../services/tripStopService'

jest.mock('../../services/tripStopService')
jest.mock('@/lib/auth', () => ({
  auth: jest.fn()
}))

const mockedAuth = jest.requireMock('@/lib/auth').auth
const mockedService = jest.mocked(tripStopService)

describe('tripStopActions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('addStopAction', () => {
    it('returns UNAUTHORIZED if no session', async () => {
      mockedAuth.mockResolvedValue(null)
      const res = await addStopAction({ tripId: 't1', cityId: 'c1', arrivalDate: '2026-10-11', departureDate: '2026-10-12' })
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error?.code).toBe('UNAUTHORIZED')
    })

    it('returns validation error on bad input', async () => {
      mockedAuth.mockResolvedValue({ user: { id: 'u1' } })
      const res = await addStopAction({ tripId: 't1', cityId: '', arrivalDate: '2026-10-12', departureDate: '2026-10-11' }) // invalid dates
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error?.code).toBe('VALIDATION_ERROR')
    })
  })

  describe('deleteStopAction', () => {
    it('calls service and ensures user ownership', async () => {
      mockedAuth.mockResolvedValue({ user: { id: 'u1' } })
      mockedService.deleteStopService.mockResolvedValue({ success: true, data: null })

      await deleteStopAction({ stopId: 's1', tripId: 't1' })
      expect(mockedService.deleteStopService).toHaveBeenCalledWith({
        stopId: 's1',
        tripId: 't1',
        userId: 'u1'
      })
    })
  })
})
