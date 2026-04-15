import { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { apiUnauthorized } from './response'

/**
 * Middleware to verify JWT token from Authorization header or cookies
 * Returns user data if valid, null otherwise
 */
export async function getAuthUser(request: NextRequest) {
  // Try to get token from Authorization header first
  const authHeader = request.headers.get('authorization')
  let token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

  // Fallback to cookie
  if (!token) {
    token = request.cookies.get('token')?.value
  }

  if (!token) return null

  const payload = await verifyToken(token)
  if (!payload) return null

  // Verify user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      isActive: true,
    },
  })

  if (!user || !user.isActive) return null

  return user
}

/**
 * Middleware to require authentication — returns error response if not authenticated
 */
export async function requireAuth(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) {
    return { user: null, response: apiUnauthorized() }
  }
  return { user, response: null }
}

/**
 * Middleware to require admin role
 */
export async function requireAdmin(request: NextRequest) {
  const { user, response } = await requireAuth(request)
  if (response) return { user: null, response }

  if (user.role !== 'admin') {
    return { user: null, response: apiForbidden('Admin access required') }
  }

  return { user, response: null }
}
