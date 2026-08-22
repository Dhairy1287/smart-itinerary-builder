import { PATCH, DELETE } from '@/app/api/trips/[tripId]/stops/[stopId]/route'
import { NextRequest } from 'next/server'
import * as tripStopService from '@/lib/services/tripStopService'

jest.mock('@/lib/auth', () => ({
  auth: jest.fn()
}))
jest.mock('@/lib/services/tripStopService')

const mockedAuth = jest.requireMock('@/lib/auth').auth
const mockedService = jest.mocked(tripStopService)

describe('Stops API', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('PATCH /api/trips/[tripId]/stops/[stopId]', () => {
    it('returns 401 if unauthorized', async () => {
      mockedAuth.mockResolvedValue(null)
      const req = new NextRequest('http://localhost/api/trips/t1/stops/s1', { method: 'PATCH' })
      const res = await PATCH(req, { params: Promise.resolve({ tripId: 't1', stopId: 's1' }) })
      expect(res.status).toBe(401)
    })

    it('calls updateStopService on success', async () => {
      mockedAuth.mockResolvedValue({ user: { id: 'u1' } })
      mockedService.updateStopService.mockResolvedValue({ success: true, data: {} as any })
      
      const req = new NextRequest('http://localhost/api/trips/t1/stops/s1', {
        method: 'PATCH',
        body: JSON.stringify({ arrivalDate: '2026-10-15' })
      })
      
      const res = await PATCH(req, { params: Promise.resolve({ tripId: 't1', stopId: 's1' }) })
      const json = await res.json()
      
      expect(res.status).toBe(200)
      expect(json.success).toBe(true)
      expect(mockedService.updateStopService).toHaveBeenCalledWith({
        tripId: 't1',
        stopId: 's1',
        userId: 'u1',
        arrivalDate: '2026-10-15'
      })
    })
  })
})
