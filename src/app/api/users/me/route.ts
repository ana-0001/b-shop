import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth, apiSuccess, apiError } from '@/lib/api'
import { z } from 'zod'

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email format').optional(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
})

// PUT /api/users/me — Update current user's profile
export async function PUT(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const body = await request.json()
    const result = updateProfileSchema.safeParse(body)
    if (!result.success) {
      return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
    }

    const { name, email, phone, avatar } = result.data

    // If email is being changed, check uniqueness
    if (email && email !== user.email) {
      const existingUser = await prisma.user.findUnique({ where: { email } })
      if (existingUser) {
        return apiError('Email already registered', 'EMAIL_EXISTS', 409)
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone !== undefined && { phone }),
        ...(avatar !== undefined && { avatar }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    })

    return apiSuccess(updatedUser, 'Profile updated successfully')
  } catch (error) {
    console.error('Profile update error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// GET /api/users/me — Get current user's profile
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    })

    if (!fullUser) {
      return apiError('User not found', 'USER_NOT_FOUND', 404)
    }

    return apiSuccess(fullUser)
  } catch (error) {
    console.error('Get profile error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
