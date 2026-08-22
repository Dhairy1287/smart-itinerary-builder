import type { Metadata } from 'next'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your GlobeTrotter account and start exploring the world.',
}

import { Suspense } from 'react'

export const dynamic = 'force-dynamic'

export default async function LoginPage() {
  return <LoginForm />
}
