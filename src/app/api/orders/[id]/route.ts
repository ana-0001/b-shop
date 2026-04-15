import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth, apiSuccess, apiError, apiNotFound, apiForbidden } from '@/lib/api'
import { z } from 'zod'

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
})

// GET /api/orders/[id] — Get order details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const { id } = await params
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    })

    if (!order) return apiNotFound('Order not found')

    // Non-admins can only see their own orders
    if (user.role !== 'admin' && order.userId !== user.id) {
      return apiNotFound('Order not found')
    }

    return apiSuccess(order)
  } catch (error) {
    console.error('Get order error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// PUT /api/orders/[id] — Update order (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response
    if (user.role !== 'admin') return apiForbidden('Admin access required')

    const { id } = await params
    const body = await request.json()
    const result = updateStatusSchema.safeParse(body)

    if (!result.success) {
      return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
    }

    const existing = await prisma.order.findUnique({ where: { id } })
    if (!existing) return apiNotFound('Order not found')

    const order = await prisma.order.update({
      where: { id },
      data: result.data,
      include: { items: true },
    })

    return apiSuccess(order, 'Order updated successfully')
  } catch (error) {
    console.error('Update order error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// DELETE /api/orders/[id] — Cancel/delete order (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response
    if (user.role !== 'admin') return apiForbidden('Admin access required')

    const { id } = await params
    const existing = await prisma.order.findUnique({ where: { id } })
    if (!existing) return apiNotFound('Order not found')

    await prisma.order.delete({ where: { id } })
    return apiSuccess(null, 'Order deleted successfully')
  } catch (error) {
    console.error('Delete order error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
