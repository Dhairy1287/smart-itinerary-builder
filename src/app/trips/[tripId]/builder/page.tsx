import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getTripWithStops } from '@/lib/repositories/tripRepository'
import { BuilderClient } from './BuilderClient'

export const metadata: Metadata = {
  title: 'Itinerary Builder',
  description: 'Plan your trip itinerary with GlobeTrotter',
}

export default async function BuilderPage(
  props: { params: Promise<{ tripId: string }> }
) {
  const session = await auth()
  if (!session) {
    redirect('/login')
  }

  const { tripId } = await props.params
  const trip = await getTripWithStops(tripId)

  if (!trip) {
    redirect('/trips')
  }

  if (trip.userId !== session.user.id) {
    redirect('/trips')
  }

  return <BuilderClient user={session.user} trip={trip} />
}
