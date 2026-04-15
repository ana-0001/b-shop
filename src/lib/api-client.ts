import { useAppStore } from '@/lib/store'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

class ApiClient {
  private isRefreshing = false
  private refreshPromise: Promise<boolean> | null = null

  private getToken(): string | undefined {
    if (typeof document === 'undefined') return undefined
    const match = document.cookie.match(/(?:^|; )token=([^;]*)/)
    return match ? decodeURIComponent(match[1]) : undefined
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      if (res.ok) return true
      return false
    } catch {
      return false
    }
  }

  private async handleTokenRefresh(): Promise<boolean> {
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise
    }

    this.isRefreshing = true
    this.refreshPromise = this.refreshToken().finally(() => {
      this.isRefreshing = false
      this.refreshPromise = null
    })

    return this.refreshPromise
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retries = 1
  ): Promise<{ success: boolean; data?: T; error?: { code: string; message: string }; message?: string; meta?: any }> {
    const token = this.getToken()

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
        credentials: 'include',
      })

      // If 401 and we haven't retried yet, try token refresh
      if (response.status === 401 && retries > 0) {
        const refreshed = await this.handleTokenRefresh()
        if (refreshed) {
          // Retry the original request with new token
          const newToken = this.getToken()
          if (newToken) {
            headers['Authorization'] = `Bearer ${newToken}`
          }
          return this.request<T>(endpoint, { ...options, headers }, retries - 1)
        }

        // Refresh failed, clear auth state
        const store = useAppStore.getState()
        if (store.isAuthenticated) {
          store.logout()
        }
      }

      return await response.json()
    } catch (error) {
      console.error('API request failed:', error)
      return {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: 'Network error. Please check your connection.',
        },
      }
    }
  }

  async get<T>(endpoint: string, params?: Record<string, string | number | undefined>) {
    const searchParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          searchParams.set(key, String(value))
        }
      })
    }
    const query = searchParams.toString()
    const url = query ? `${endpoint}?${query}` : endpoint
    return this.request<T>(url)
  }

  async post<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async del<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

export const api = new ApiClient()
