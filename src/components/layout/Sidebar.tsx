'use client'

import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/useTranslation'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  User,
  LogOut,
  Moon,
  Sun,
  Languages,
  Menu,
  X,
  Store,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface SidebarProps {
  className?: string
}

const navItems = [
  { key: 'dashboard' as const, icon: LayoutDashboard, labelKey: 'nav.home' },
  { key: 'products' as const, icon: Package, labelKey: 'nav.products' },
  { key: 'orders' as const, icon: ShoppingCart, labelKey: 'nav.orders' },
  { key: 'profile' as const, icon: User, labelKey: 'nav.profile' },
]

export function Sidebar({ className }: SidebarProps) {
  const { currentScreen, setScreen, sidebarOpen, toggleSidebar, theme, toggleTheme, locale, toggleLocale } = useAppStore()
  const { t } = useTranslation()

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 z-50 h-full w-64 bg-card border-e border-border flex flex-col transition-transform duration-300 ease-in-out',
          locale === 'ar' ? 'right-0' : 'left-0',
          'lg:translate-x-0',
          !sidebarOpen && (locale === 'ar' ? 'translate-x-full' : '-translate-x-full'),
          sidebarOpen && 'translate-x-0',
          className
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold">{t('common.appName')}</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-1 rounded-md hover:bg-accent"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentScreen === item.key
            return (
              <button
                key={item.key}
                onClick={() => {
                  setScreen(item.key)
                  if (sidebarOpen) toggleSidebar()
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{t(item.labelKey)}</span>
              </button>
            )
          })}
        </nav>

        {/* Bottom section */}
        <div className="px-3 py-4 border-t border-border space-y-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            <span>{t('profile.theme')}</span>
            <span className="ms-auto text-xs text-muted-foreground">
              {theme === 'light' ? t('profile.light') : t('profile.dark')}
            </span>
          </button>

          {/* Language toggle */}
          <button
            onClick={toggleLocale}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <Languages className="w-5 h-5" />
            <span>{t('profile.language')}</span>
            <span className="ms-auto text-xs text-muted-foreground">
              {locale === 'en' ? 'العربية' : 'English'}
            </span>
          </button>

          {/* Logout */}
          <button
            onClick={() => {
              useAppStore.getState().logout()
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>{t('common.logout')}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
