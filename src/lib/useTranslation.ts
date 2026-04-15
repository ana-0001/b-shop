'use client'

import { useAppStore } from '@/lib/store'
import { t, type Locale } from '@/lib/i18n'

export function useTranslation() {
  const locale = useAppStore((s) => s.locale)

  return {
    t: (key: string, params?: Record<string, string | number>) => t(locale, key, params),
    locale: locale as Locale,
    dir: locale === 'ar' ? 'rtl' as const : 'ltr' as const,
    isRTL: locale === 'ar',
  }
}
