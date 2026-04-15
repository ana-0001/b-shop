import en from '@/i18n/en.json'
import ar from '@/i18n/ar.json'

const translations = { en, ar } as const
export type Locale = 'en' | 'ar'

type NestedObject = { [key: string]: string | NestedObject }

function getNestedValue(obj: NestedObject, path: string): string {
  const keys = path.split('.')
  let current: string | NestedObject = obj
  for (const key of keys) {
    if (typeof current === 'object' && current !== null && key in current) {
      current = current[key]
    } else {
      return path
    }
  }
  return typeof current === 'string' ? current : path
}

export function t(locale: Locale, key: string, params?: Record<string, string | number>): string {
  const translation = translations[locale]
  let value = getNestedValue(translation as unknown as NestedObject, key)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      value = value.replace(`{{${k}}}`, String(v))
    })
  }
  return value
}

export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr'
}

export function isRTL(locale: Locale): boolean {
  return locale === 'ar'
}
