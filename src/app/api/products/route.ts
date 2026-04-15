import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth, apiSuccess, apiCreated, apiError, apiNotFound, apiForbidden } from '@/lib/api'
import { z } from 'zod'

// Schema for creating/updating products
const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  price: z.coerce.number().positive('Price must be positive'),
  compareAtPrice: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
  category: z.string().optional(),
  image: z.string().optional(),
  images: z.string().optional(),
  status: z.enum(['active', 'draft', 'archived']).default('active'),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  weight: z.coerce.number().positive().optional().nullable(),
  dimensions: z.string().optional(),
})

// Helper to generate slug from name
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\u0621-\u064A]+/g, '-')
    .replace(/^-+|-+$/g, '')
    + '-' + Date.now().toString(36)
}

// GET /api/products — List products with optional filters
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const status = searchParams.get('status') || ''
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Build where clause
    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { category: { contains: search } },
      ]
    }
    if (category) where.category = category
    if (status) where.status = status

    // Only admins see draft/archived products
    if (user.role !== 'admin') {
      where.status = 'active'
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { [sortBy]: sortOrder as 'asc' | 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return apiSuccess(products, undefined, undefined, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('Get products error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// POST /api/products — Create product (admin only)
export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    if (user.role !== 'admin') {
      return apiForbidden('Admin access required')
    }

    const body = await request.json()
    const result = productSchema.safeParse(body)

    if (!result.success) {
      return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
    }

    const { name, sku } = result.data

    // Check unique constraints
    if (sku) {
      const existingSku = await prisma.product.findUnique({ where: { sku } })
      if (existingSku) {
        return apiError('SKU already exists', 'SKU_EXISTS', 409)
      }
    }

    const product = await prisma.product.create({
      data: {
        ...result.data,
        slug: generateSlug(name),
      },
    })

    return apiCreated(product, 'Product created successfully')
  } catch (error) {
    console.error('Create product error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
