import { createTripAction, deleteTripAction } from '../tripActions'
import * as tripService from '../../services/tripService'

jest.mock('../../services/tripService')
jest.mock('@/lib/storage')
jest.mock('@/lib/auth', () => ({
  auth: jest.fn()
}))

const mockedAuth = jest.requireMock('@/lib/auth').auth
const mockedService = jest.mocked(tripService)

describe('tripActions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('createTripAction', () => {
    it('returns UNAUTHORIZED if no session', async () => {
      mockedAuth.mockResolvedValue(null)
      const formData = new FormData()
      const res = await createTripAction(formData)
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error?.code).toBe('UNAUTHORIZED')
    })

    it('returns validation error on bad input', async () => {
      mockedAuth.mockResolvedValue({ user: { id: 'u1' } })
      const formData = new FormData() // empty
      const res = await createTripAction(formData)
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error?.code).toBe('VALIDATION_ERROR')
    })

    it('calls service and returns success on valid input', async () => {
      mockedAuth.mockResolvedValue({ user: { id: 'u1' } })
      const formData = new FormData()
      formData.append('name', 'My Trip')
      formData.append('startDate', '2026-10-10')
      formData.append('endDate', '2026-10-15')
      formData.append('currency', 'USD')

      mockedService.createTripService.mockResolvedValue({ success: true, data: { id: 't1' } } as any)

      const res = await createTripAction(formData)
      expect(res.success).toBe(true)
      expect(mockedService.createTripService).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'u1',
        name: 'My Trip'
      }))
    })
  })
})
