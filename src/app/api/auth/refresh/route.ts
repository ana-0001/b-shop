import { NextRequest } from 'next/server'
import { jwtVerify, SignJWT } from 'jose'
import { apiSuccess, apiError, apiUnauthorized } from '@/lib/api'
import { prisma } from '@/lib/db'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'bshop-secret-key-change-in-production')

// POST /api/auth/refresh — Refresh access token
export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refreshToken')?.value

    if (!refreshToken) {
      return apiUnauthorized('Refresh token missing')
    }

    // Verify refresh token
    let payload: { userId: string; email: string; role: string }
    try {
      const { payload: p } = await jwtVerify(refreshToken, JWT_SECRET)
      payload = p as unknown as typeof payload
    } catch {
      return apiUnauthorized('Invalid or expired refresh token')
    }

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, isActive: true },
    })

    if (!user || !user.isActive) {
      return apiUnauthorized('User not found or inactive')
    }

    // Generate new access token (15 minutes)
    const newAccessToken = await new SignJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('15m')
      .sign(JWT_SECRET)

    const response = apiSuccess({ accessToken: newAccessToken }, 'Token refreshed successfully')

    // Set new access token cookie
    response.cookies.set('token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60,
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Token refresh error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
