import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { apiSuccess, apiError } from '@/lib/api'
import { z } from 'zod'

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
})

// POST /api/auth/forgot-password
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const result = forgotPasswordSchema.safeParse(body)
    if (!result.success) {
      return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
    }

    const { email } = result.data

    // Check if user exists (always return success to prevent email enumeration)
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    })

    // In a real application, you would:
    // 1. Generate a reset token
    // 2. Store it in the database with an expiration
    // 3. Send an email with a reset link

    // For now, always return success
    return apiSuccess(
      { message: 'If an account with this email exists, a reset link has been sent.' },
      'Password reset email sent'
    )
  } catch (error) {
    console.error('Forgot password error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
