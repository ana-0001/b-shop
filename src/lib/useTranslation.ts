'use client'

import { t, type Locale } from '@/lib/i18n'

export function useTranslation() {
  // We'll read from the store directly to avoid hook dependency issues
  // This is a simple approach - the locale comes from the store
  const getLocale = (): Locale => {
    if (typeof window === 'undefined') return 'en'
    try {
      const stored = localStorage.getItem('bshop-store')
      if (stored) {
        const parsed = JSON.parse(stored)
        return parsed?.state?.locale || 'en'
      }
    } catch {}
    return 'en'
  }

  const locale = getLocale()

  return {
    t: (key: string, params?: Record<string, string | number>) => t(locale, key, params),
    locale,
    dir: locale === 'ar' ? 'rtl' as const : 'ltr' as const,
    isRTL: locale === 'ar',
  }
}
