import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    template: '%s | GlobeTrotter',
    default: 'GlobeTrotter',
  },
  description: 'Your passport to seamless travel planning',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
