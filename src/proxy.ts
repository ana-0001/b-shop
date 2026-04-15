import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify, SignJWT } from 'jose'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'b-shop-secret-key-change-in-production-min-32-chars!!'
)

// Routes that don't require authentication
const publicRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/refresh',
  '/api/health',
  '/_next',
  '/favicon',
]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Allow static files and Next.js internals
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/static/') ||
    pathname.includes('.') // static files like images, etc.
  ) {
    return NextResponse.next()
  }

  // Check for auth token on API routes
  if (pathname.startsWith('/api/')) {
    let token = request.cookies.get('token')?.value ||
      request.headers.get('Authorization')?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      )
    }

    // Verify the access token
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET)

      // Check if token is about to expire (less than 2 minutes)
      const exp = payload.exp as number
      const now = Math.floor(Date.now() / 1000)

      if (exp - now < 120) {
        // Token expiring soon, try silent refresh
        const refreshToken = request.cookies.get('refreshToken')?.value

        if (refreshToken) {
          try {
            const { payload: refreshPayload } = await jwtVerify(refreshToken, JWT_SECRET)

            // Generate new access token
            const newAccessToken = await new SignJWT({
              userId: refreshPayload.userId,
              email: refreshPayload.email,
              role: refreshPayload.role,
            })
              .setProtectedHeader({ alg: 'HS256' })
              .setIssuedAt()
              .setExpirationTime('15m')
              .sign(JWT_SECRET)

            // Continue the request with new token
            const requestHeaders = new Headers(request.headers)
            requestHeaders.set('Authorization', `Bearer ${newAccessToken}`)

            const response = NextResponse.next({
              request: {
                headers: requestHeaders,
              },
            })

            // Set new token cookie
            response.cookies.set('token', newAccessToken, {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              maxAge: 15 * 60,
              path: '/',
            })

            // Signal to client that token was refreshed
            response.headers.set('X-Token-Refreshed', 'true')

            return response
          } catch {
            // Refresh token invalid, let it proceed with current (expiring) token
          }
        }

        // Signal that token is expiring soon (client can proactively refresh)
        const response = NextResponse.next()
        response.headers.set('X-Token-Expiring-Soon', 'true')
        return response
      }

      return NextResponse.next()
    } catch {
      // Access token expired or invalid, try refresh token
      const refreshToken = request.cookies.get('refreshToken')?.value

      if (!refreshToken) {
        return NextResponse.json(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'Session expired, please login again' } },
          { status: 401 }
        )
      }

      try {
        const { payload: refreshPayload } = await jwtVerify(refreshToken, JWT_SECRET)

        // Generate new access token
        const newAccessToken = await new SignJWT({
          userId: refreshPayload.userId,
          email: refreshPayload.email,
          role: refreshPayload.role,
        })
          .setProtectedHeader({ alg: 'HS256' })
          .setIssuedAt()
          .setExpirationTime('15m')
          .sign(JWT_SECRET)

        // Continue the request with new token
        const requestHeaders = new Headers(request.headers)
        requestHeaders.set('Authorization', `Bearer ${newAccessToken}`)

        const response = NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        })

        // Set new token cookie
        response.cookies.set('token', newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 15 * 60,
          path: '/',
        })

        // Signal to client that token was refreshed
        response.headers.set('X-Token-Refreshed', 'true')

        return response
      } catch {
        return NextResponse.json(
          { success: false, error: { code: 'UNAUTHORIZED', message: 'Session expired, please login again' } },
          { status: 401 }
        )
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Match all API routes
    '/api/:path*',
    // Match all pages except static files
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
