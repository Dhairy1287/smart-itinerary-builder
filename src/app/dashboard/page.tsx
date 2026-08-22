import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getUserTripStats } from '@/lib/services/tripService'
import { getPopularCities } from '@/lib/repositories/cityRepository'
import { DashboardClient } from './DashboardClient'

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your GlobeTrotter travel dashboard',
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session) {
    redirect('/login')
  }

  const [stats, popularCities] = await Promise.all([
    getUserTripStats(session.user.id),
    getPopularCities(12),
  ])

  return (
    <DashboardClient
      user={session.user}
      stats={stats}
      popularCities={popularCities}
    />
  )
}
