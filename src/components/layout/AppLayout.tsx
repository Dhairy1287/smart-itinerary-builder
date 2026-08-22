import React from 'react'
import { AppHeader, User } from './AppHeader'
import { ToastProvider } from '../ui/ToastProvider'

export interface AppLayoutProps {
  children: React.ReactNode
  user?: User | null
}

export function AppLayout({ children, user }: AppLayoutProps) {
  return (
    <ToastProvider>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--gt-slate-50)' }}>
        <AppHeader user={user} />
        
        <main style={{ flex: 1, padding: '32px 24px' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
            {children}
          </div>
        </main>
      </div>
    </ToastProvider>
  )
}
