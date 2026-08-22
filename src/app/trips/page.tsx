import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { listUserTrips } from '@/lib/repositories/tripRepository'
import { TripsClient } from './TripsClient'

export const metadata: Metadata = {
  title: 'My Trips',
  description: 'View and manage your trips',
}

export default async function TripsPage() {
  const session = await auth()
  if (!session) {
    redirect('/login')
  }

  const result = await listUserTrips({
    userId: session.user.id,
    page: 1,
    pageSize: 12,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  })

  return <TripsClient user={session.user} initialData={result} />
}
