import type { Metadata } from 'next'
import ResetPasswordForm from './ResetPasswordForm'

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Set a new password for your GlobeTrotter account.',
}

export const dynamic = 'force-dynamic'

export default function ResetPasswordPage() {
  return <ResetPasswordForm />
}
