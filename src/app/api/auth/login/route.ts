import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { hashPassword, verifyPassword, generateAccessToken, generateRefreshToken } from '@/lib/auth'
import { apiSuccess, apiError, apiCreated, apiUnauthorized } from '@/lib/api'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Determine if login or register based on fields
    if (body.name) {
      // Register
      const result = registerSchema.safeParse(body)
      if (!result.success) {
        return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
      }

      const { name, email, password, phone } = result.data

      // Check if user exists
      const existingUser = await prisma.user.findUnique({ where: { email } })
      if (existingUser) {
        return apiError('Email already registered', 'EMAIL_EXISTS', 409)
      }

      // Create user
      const hashedPassword = hashPassword(password)
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          phone,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          createdAt: true,
        },
      })

      // Generate tokens
      const accessToken = await generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      })
      const refreshToken = await generateRefreshToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      })

      const response = apiCreated({ user, accessToken }, 'Account created successfully')

      // Set cookies
      response.cookies.set('token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60, // 15 minutes
        path: '/',
      })
      response.cookies.set('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: '/',
      })

      return response
    } else {
      // Login
      const result = loginSchema.safeParse(body)
      if (!result.success) {
        return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
      }

      const { email, password } = result.data

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          password: true,
          isActive: true,
        },
      })

      if (!user || !user.isActive) {
        return apiUnauthorized('Invalid email or password')
      }

      // Verify password
      const isValid = verifyPassword(password, user.password)
      if (!isValid) {
        return apiUnauthorized('Invalid email or password')
      }

      // Generate tokens
      const accessToken = await generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      })
      const refreshToken = await generateRefreshToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      })

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...userWithoutPassword } = user

      const response = apiSuccess({
        user: userWithoutPassword,
        accessToken,
      }, 'Login successful')

      // Set cookies
      response.cookies.set('token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60,
        path: '/',
      })
      response.cookies.set('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60,
        path: '/',
      })

      return response
    }
  } catch (error) {
    console.error('Auth error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
