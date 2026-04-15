'use client'

import { useAppStore } from '@/lib/store'
import { useTranslation } from '@/lib/useTranslation'
import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  const { setScreen, isAuthenticated } = useAppStore()
  const { t } = useTranslation()

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="mx-auto w-20 h-20 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center mb-6">
          <AlertTriangle className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
        </div>
        <h1 className="text-6xl font-bold text-muted-foreground mb-2">404</h1>
        <h2 className="text-2xl font-semibold mb-2">{t('errors.404')}</h2>
        <p className="text-muted-foreground mb-8">{t('errors.404Desc')}</p>
        <Button onClick={() => setScreen(isAuthenticated ? 'dashboard' : 'login')}>
          <ArrowLeft className="w-4 h-4 me-2" />
          {t('errors.goHome')}
        </Button>
      </motion.div>
    </div>
  )
}
