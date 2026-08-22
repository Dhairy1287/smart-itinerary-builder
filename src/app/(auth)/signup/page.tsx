import type { Metadata } from 'next'
import RegisterForm from './RegisterForm'

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Join GlobeTrotter and start planning your perfect travel itinerary.',
}

export default function SignupPage() {
  return <RegisterForm />
}
