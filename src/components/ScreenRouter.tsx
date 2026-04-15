'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { LoginPage } from '@/components/auth/LoginPage'
import { SignUpPage } from '@/components/auth/SignUpPage'
import { ForgotPasswordPage } from '@/components/auth/ForgotPasswordPage'
import { MainLayout } from '@/components/layout/MainLayout'
import { DashboardPage } from '@/components/dashboard/DashboardPage'
import { ProductsPage } from '@/components/products/ProductsPage'
import { OrdersPage } from '@/components/orders/OrdersPage'
import { ProfilePage } from '@/components/profile/ProfilePage'
import { Store } from 'lucide-react'
import { motion } from 'framer-motion'

export function ScreenRouter() {
  const { currentScreen, isAuthenticated } = useAppStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Show splash screen on first load
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
            <Store className="w-9 h-9 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold">B-shop</h1>
        </motion.div>
      </div>
    )
  }

  // Auth screens
  if (!isAuthenticated) {
    switch (currentScreen) {
      case 'login':
        return <LoginPage />
      case 'signup':
        return <SignUpPage />
      case 'forgot-password':
        return <ForgotPasswordPage />
      default:
        return <LoginPage />
    }
  }

  // App screens (authenticated)
  const pages: Record<string, React.ReactNode> = {
    dashboard: <DashboardPage />,
    products: <ProductsPage />,
    orders: <OrdersPage />,
    profile: <ProfilePage />,
  }

  return (
    <MainLayout>
      <motion.div
        key={currentScreen}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {pages[currentScreen] || <DashboardPage />}
      </motion.div>
    </MainLayout>
  )
}
