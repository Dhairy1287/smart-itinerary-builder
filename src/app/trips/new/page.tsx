import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { CreateTripForm } from './CreateTripForm'

export const metadata: Metadata = {
  title: 'Create Trip',
  description: 'Plan a new trip with GlobeTrotter',
}

export default async function CreateTripPage() {
  const session = await auth()
  if (!session) {
    redirect('/login')
  }

  return <CreateTripForm user={session.user} />
}
