import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth, apiSuccess, apiError, apiNotFound, apiForbidden } from '@/lib/api'
import { z } from 'zod'

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive().optional(),
  compareAtPrice: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0).optional(),
  category: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  images: z.string().optional().nullable(),
  status: z.enum(['active', 'draft', 'archived']).optional(),
  sku: z.string().optional().nullable(),
  barcode: z.string().optional().nullable(),
  weight: z.coerce.number().positive().optional().nullable(),
  dimensions: z.string().optional().nullable(),
})

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\u0621-\u064A]+/g, '-')
    .replace(/^-+|-+$/g, '')
    + '-' + Date.now().toString(36)
}

// GET /api/products/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    const { id } = await params
    const product = await prisma.product.findUnique({ where: { id } })

    if (!product) return apiNotFound('Product not found')
    if (user.role !== 'admin' && product.status !== 'active') return apiNotFound('Product not found')

    return apiSuccess(product)
  } catch (error) {
    console.error('Get product error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// PUT /api/products/[id]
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
    const result = updateProductSchema.safeParse(body)

    if (!result.success) {
      return apiError('Validation failed', 'VALIDATION_ERROR', 400, result.error.flatten().fieldErrors)
    }

    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) return apiNotFound('Product not found')

    if (result.data.sku && result.data.sku !== existing.sku) {
      const existingSku = await prisma.product.findUnique({ where: { sku: result.data.sku } })
      if (existingSku) return apiError('SKU already exists', 'SKU_EXISTS', 409)
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...result.data,
        ...(result.data.name ? { slug: generateSlug(result.data.name) } : {}),
      },
    })

    return apiSuccess(product, 'Product updated successfully')
  } catch (error) {
    console.error('Update product error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}

// DELETE /api/products/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response
    if (user.role !== 'admin') return apiForbidden('Admin access required')

    const { id } = await params
    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) return apiNotFound('Product not found')

    await prisma.product.delete({ where: { id } })
    return apiSuccess(null, 'Product deleted successfully')
  } catch (error) {
    console.error('Delete product error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
