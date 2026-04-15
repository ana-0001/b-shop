import { NextRequest } from 'next/server'
import { getAuthUser, apiUnauthorized, apiSuccess, apiError } from '@/lib/api'

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return apiUnauthorized()
    }

    return apiSuccess({ user })
  } catch (error) {
    console.error('Get current user error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  // Logout: clear cookies
  try {
    const response = apiSuccess(null, 'Logged out successfully')

    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    })
    response.cookies.set('refreshToken', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
