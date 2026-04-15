'use client'

import { Component, type ReactNode } from 'react'
import { useAppStore } from '@/lib/store'
import { useTranslation } from '@/lib/useTranslation'
import { Button } from '@/components/ui/button'
import { ServerCrash, ArrowLeft } from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return <ErrorFallback error={this.state.error} reset={() => this.setState({ hasError: false, error: null })} />
    }
    return this.props.children
  }
}

function ErrorFallback({ error, reset }: { error: Error | null; reset: () => void }) {
  const { t } = useTranslation()
  const { setScreen, isAuthenticated } = useAppStore()

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="mx-auto w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-6">
          <ServerCrash className="w-10 h-10 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-4xl font-bold text-muted-foreground mb-2">Oops!</h1>
        <h2 className="text-xl font-semibold mb-2">{t('errors.500')}</h2>
        <p className="text-muted-foreground mb-2">{t('errors.500Desc')}</p>
        {error && process.env.NODE_ENV === 'development' && (
          <pre className="mt-4 p-3 rounded-lg bg-muted text-xs text-left overflow-auto max-h-32">
            {error.message}
          </pre>
        )}
        <div className="flex gap-3 justify-center mt-6">
          <Button variant="outline" onClick={reset}>
            {t('errors.retry')}
          </Button>
          <Button onClick={() => setScreen(isAuthenticated ? 'dashboard' : 'login')}>
            <ArrowLeft className="w-4 h-4 me-2" />
            {t('errors.goHome')}
          </Button>
        </div>
      </div>
    </div>
  )
}
