import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth, apiSuccess, apiCreated, apiError, apiForbidden } from '@/lib/api'
import { z } from 'zod'

const orderItemSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().min(1),
  productImage: z.string().optional(),
  price: z.number().positive(),
  quantity: z.number().int().positive(),
  total: z.number().positive(),
})

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Order must have at least one item'),
  subtotal: z.number().nonnegative(),
  tax: z.number().nonnegative().default(0),
  shipping: z.number().nonnegative().default(0),
  discount: z.number().nonnegative().default(0),
  total: z.number().nonnegative(),
  paymentMethod: z.enum(['credit_card', 'cash_on_delivery', 'bank_transfer']).optional(),
  shippingAddress: z.string().optional(),
  notes: z.string().optional(),
})

// Generate order number
function generateOrderNumber(): string {
  const date = new Date()
  const prefix = 'BS'
  const dateStr = date.getFullYear().toString().slice(2)
    + String(date.getMonth() + 1).padStart(2, '0')
    + String(date.getDate()).padStart(2, '0')
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}-${dateStr}-${random}`
}

// GET /api/orders — List orders
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status') || ''

    const where: Record<string, unknown> = {}
    if (status) where.status = status

    // Non-admins only see their own orders
    if (user.role !== 'admin') {
      where.userId = user.id
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: true,
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    return apiSuccess(orders, undefined, undefined, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('Get orders error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// POST /api/orders — Create order
export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const body = await request.json()
    const result = createOrderSchema.safeParse(body)

    if (!result.success) {
      return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
    }

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: user.id,
        ...result.data,
        items: {
          create: result.data.items,
        },
      },
      include: { items: true },
    })

    return apiCreated(order, 'Order created successfully')
  } catch (error) {
    console.error('Create order error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
