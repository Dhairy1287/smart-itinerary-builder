import { GET } from '@/app/api/trips/route'
import { NextRequest } from 'next/server'
import * as tripRepo from '@/lib/repositories/tripRepository'

jest.mock('@/lib/auth', () => ({
  auth: jest.fn()
}))
jest.mock('@/lib/repositories/tripRepository')

const mockedAuth = jest.requireMock('@/lib/auth').auth
const mockedRepo = jest.mocked(tripRepo)

describe('GET /api/trips', () => {
  it('returns 401 if unauthorized', async () => {
    mockedAuth.mockResolvedValue(null)
    const req = new NextRequest('http://localhost/api/trips')
    const res = await GET(req)
    expect(res.status).toBe(401)
  })

  it('calls repository with correct parameters', async () => {
    mockedAuth.mockResolvedValue({ user: { id: 'u1' } })
    mockedRepo.listUserTrips.mockResolvedValue({ trips: [], total: 0, page: 1, pageSize: 12, totalPages: 0 })
    
    const req = new NextRequest('http://localhost/api/trips?search=paris&page=2')
    const res = await GET(req)
    const json = await res.json()
    
    expect(res.status).toBe(200)
    expect(json.success).toBe(true)
    expect(mockedRepo.listUserTrips).toHaveBeenCalledWith({
      userId: 'u1',
      search: 'paris',
      page: 2,
      pageSize: undefined,
      sortBy: undefined,
      sortOrder: undefined,
      status: undefined
    })
  })
})
