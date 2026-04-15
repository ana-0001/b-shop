'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, theme, locale, setTheme } = useAppStore()

  // Apply theme on mount
  useEffect(() => {
    setTheme(theme)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Apply locale on mount
  useEffect(() => {
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = locale
  }, [locale])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      useAppStore.getState().setScreen('login')
    }
  }, [isAuthenticated])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className={cn(
        'min-h-screen flex flex-col',
        locale === 'ar' ? 'lg:me-64' : 'lg:ms-64'
      )}>
        <Header />
        <main className="flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
