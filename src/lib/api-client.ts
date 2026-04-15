import { useAppStore } from '@/lib/store'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

class ApiClient {
  private getToken(): string | undefined {
    if (typeof document === 'undefined') return undefined
    const match = document.cookie.match(/(?:^|; )token=([^;]*)/)
    return match ? decodeURIComponent(match[1]) : undefined
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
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
      })

      // If 401, clear auth state
      if (response.status === 401) {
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
