import { createTripService, deleteTripService, updateTripService } from '../tripService'
import { budgetToCents } from '@/lib/utils'
import * as tripRepository from '../../repositories/tripRepository'

jest.mock('../../repositories/tripRepository')

const mockedRepo = jest.mocked(tripRepository)

describe('tripService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('budgetToCents', () => {
    it('converts decimal to cents', () => {
      expect(budgetToCents('1234.56')).toBe(123456)
      expect(budgetToCents('10')).toBe(1000)
    })

    it('returns undefined for invalid or negative inputs', () => {
      expect(budgetToCents('')).toBeUndefined()
      expect(budgetToCents('-10')).toBeUndefined()
      expect(budgetToCents('abc')).toBeUndefined()
    })
  })

  describe('createTripService', () => {
    it('returns error if dates are invalid', async () => {
      const res = await createTripService({
        userId: '1',
        name: 'Test',
        startDate: 'invalid',
        endDate: '2026-10-10',
        currency: 'USD'
      })
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error.code).toBe('INVALID_DATE')
    })

    it('returns error if end date is before start date', async () => {
      const res = await createTripService({
        userId: '1',
        name: 'Test',
        startDate: '2026-10-15',
        endDate: '2026-10-10',
        currency: 'USD'
      })
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error.code).toBe('INVALID_DATE_RANGE')
    })

    it('creates trip successfully', async () => {
      mockedRepo.createTrip.mockResolvedValue({ id: 'trip-1', userId: '1', name: 'Test' } as any)
      const res = await createTripService({
        userId: '1',
        name: 'Test',
        startDate: '2026-10-10',
        endDate: '2026-10-15',
        currency: 'USD'
      })
      expect(res.success).toBe(true)
      expect(mockedRepo.createTrip).toHaveBeenCalled()
    })
  })

  describe('deleteTripService', () => {
    it('fails if trip not found', async () => {
      mockedRepo.getTripById.mockResolvedValue(null)
      const res = await deleteTripService('trip-1', 'user-1')
      expect(res.success).toBe(false)
    })

    it('fails if user is not owner', async () => {
      mockedRepo.getTripById.mockResolvedValue({ id: 'trip-1', userId: 'user-2' } as any)
      const res = await deleteTripService('trip-1', 'user-1')
      expect(res.success).toBe(false)
      if (!res.success) expect(res.error.code).toBe('FORBIDDEN')
    })

    it('deletes successfully if owner', async () => {
      mockedRepo.getTripById.mockResolvedValue({ id: 'trip-1', userId: 'user-1' } as any)
      mockedRepo.deleteTrip.mockResolvedValue(undefined)
      const res = await deleteTripService('trip-1', 'user-1')
      expect(res.success).toBe(true)
      expect(mockedRepo.deleteTrip).toHaveBeenCalledWith('trip-1')
    })
  })
})
