import { NextRequest, NextResponse } from 'next/server'

// Routes that don't require authentication
const publicRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/refresh',
  '/api/health',
  '/api/download',
]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow all non-API routes (pages are client-side SPA)
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Allow public API routes
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Protected API routes — check for auth token
  const token = request.cookies.get('token')?.value ||
    request.headers.get('Authorization')?.replace('Bearer ', '')

  if (!token) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/api/:path*',
  ],
}
