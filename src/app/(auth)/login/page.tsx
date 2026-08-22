import type { Metadata } from 'next'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your GlobeTrotter account and start exploring the world.',
}

export default function LoginPage() {
  return <LoginForm />
}
