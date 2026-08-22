import { prisma } from '@/lib/prisma'
import type { City } from '@prisma/client'

export type CitySearchResult = Pick<City, 'id' | 'name' | 'country' | 'countryCode' | 'region' | 'imageUrl'>

/**
 * Search cities by name (case-insensitive prefix/contains match)
 */
export async function searchCities(query: string, limit = 10): Promise<CitySearchResult[]> {
  return prisma.city.findMany({
    where: {
      name: {
        contains: query,
        mode: 'insensitive',
      },
    },
    select: {
      id: true,
      name: true,
      country: true,
      countryCode: true,
      region: true,
      imageUrl: true,
    },
    orderBy: [{ popular: 'desc' }, { name: 'asc' }],
    take: limit,
  })
}

/**
 * List popular cities for destination discovery
 */
export async function getPopularCities(limit = 12): Promise<CitySearchResult[]> {
  return prisma.city.findMany({
    where: { popular: true },
    select: {
      id: true,
      name: true,
      country: true,
      countryCode: true,
      region: true,
      imageUrl: true,
    },
    orderBy: { name: 'asc' },
    take: limit,
  })
}

/**
 * Get a city by ID
 */
export async function getCityById(id: string): Promise<City | null> {
  return prisma.city.findUnique({ where: { id } })
}
