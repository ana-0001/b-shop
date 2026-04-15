'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Screen = 
  | 'splash' 
  | 'login' 
  | 'signup' 
  | 'forgot-password' 
  | 'dashboard' 
  | 'products' 
  | 'orders' 
  | 'profile'

interface UserData {
  id: string
  name: string
  email: string
  role: string
  avatar?: string
  phone?: string
}

interface AppState {
  // Navigation
  currentScreen: Screen
  previousScreen: Screen | null
  setScreen: (screen: Screen) => void
  goBack: () => void

  // Auth
  user: UserData | null
  isAuthenticated: boolean
  login: (user: UserData) => void
  logout: () => void

  // Theme
  theme: 'light' | 'dark'
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void

  // Language
  locale: 'en' | 'ar'
  setLocale: (locale: 'en' | 'ar') => void
  toggleLocale: () => void

  // UI
  sidebarOpen: boolean
  toggleSidebar: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Navigation
      currentScreen: 'splash',
      previousScreen: null,
      setScreen: (screen) =>
        set((state) => ({
          currentScreen: screen,
          previousScreen: state.currentScreen,
        })),
      goBack: () =>
        set((state) => ({
          currentScreen: state.previousScreen || 'dashboard',
          previousScreen: null,
        })),

      // Auth
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true, currentScreen: 'dashboard' }),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          currentScreen: 'login',
          previousScreen: null,
          sidebarOpen: false,
        }),

      // Theme
      theme: 'light',
      setTheme: (theme) => {
        set({ theme })
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark')
        }
      },
      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light'
        get().setTheme(newTheme)
      },

      // Language
      locale: 'en',
      setLocale: (locale) => {
        set({ locale })
        if (typeof document !== 'undefined') {
          document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
          document.documentElement.lang = locale
        }
      },
      toggleLocale: () => {
        const newLocale = get().locale === 'en' ? 'ar' : 'en'
        get().setLocale(newLocale)
      },

      // UI
      sidebarOpen: false,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    {
      name: 'bshop-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        locale: state.locale,
      }),
    }
  )
)
