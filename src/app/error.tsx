'use client'

import { useAppStore } from '@/lib/store'
import { useTranslation } from '@/lib/useTranslation'
import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { ServerCrash, ArrowLeft } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { setScreen, isAuthenticated } = useAppStore()
  const { t } = useTranslation()

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="mx-auto w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-6">
          <ServerCrash className="w-10 h-10 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-6xl font-bold text-muted-foreground mb-2">500</h1>
        <h2 className="text-2xl font-semibold mb-2">{t('errors.500')}</h2>
        <p className="text-muted-foreground mb-8">{t('errors.500Desc')}</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={reset}>
            {t('errors.retry')}
          </Button>
          <Button onClick={() => setScreen(isAuthenticated ? 'dashboard' : 'login')}>
            <ArrowLeft className="w-4 h-4 me-2" />
            {t('errors.goHome')}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
