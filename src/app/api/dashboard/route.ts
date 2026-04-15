import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth, apiSuccess, apiError } from '@/lib/api'

// GET /api/dashboard — Dashboard statistics
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request)
    if (response) return response

    // Only admins can see dashboard stats
    if (user.role !== 'admin') {
      // Regular users get their own stats
      const [userOrders, userOrderTotal] = await Promise.all([
        prisma.order.count({
          where: { userId: user.id },
        }),
        prisma.order.aggregate({
          where: { userId: user.id },
          _sum: { total: true },
        }),
      ])

      return apiSuccess({
        totalOrders: userOrders,
        totalSpent: userOrderTotal._sum.total || 0,
      })
    }

    // Admin dashboard stats
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const [
      totalProducts,
      activeProducts,
      totalOrders,
      recentOrders,
      pendingOrders,
      deliveredOrders,
      totalCustomers,
      revenue30d,
      revenue7d,
      topProducts,
      recentOrderList,
    ] = await Promise.all([
      // Product stats
      prisma.product.count(),
      prisma.product.count({ where: { status: 'active' } }),

      // Order stats
      prisma.order.count(),
      prisma.order.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.order.count({ where: { status: 'pending' } }),
      prisma.order.count({ where: { status: 'delivered' } }),

      // Customer stats
      prisma.user.count({ where: { role: 'user' } }),

      // Revenue
      prisma.order.aggregate({
        where: {
          createdAt: { gte: thirtyDaysAgo },
          status: { not: 'cancelled' },
        },
        _sum: { total: true },
      }),
      prisma.order.aggregate({
        where: {
          createdAt: { gte: sevenDaysAgo },
          status: { not: 'cancelled' },
        },
        _sum: { total: true },
      }),

      // Top products (by appearing in orders)
      prisma.$queryRaw`
        SELECT oi."productName", SUM(oi."quantity") as totalSold, SUM(oi."total") as revenue
        FROM "OrderItem" oi
        GROUP BY oi."productId", oi."productName"
        ORDER BY totalSold DESC
        LIMIT 5
      ` as Array<{ productName: string; totalSold: number; revenue: number }>,

      // Recent orders
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          items: { take: 1 },
        },
      }),
    ])

    // Revenue chart data (last 12 months)
    const monthlyRevenue = await prisma.$queryRaw`
      SELECT 
        strftime('%Y-%m', o."createdAt") as month,
        SUM(o."total") as revenue,
        COUNT(o.id) as orders
      FROM "Order" o
      WHERE o."status" != 'cancelled'
        AND o."createdAt" >= datetime('now', '-12 months')
      GROUP BY strftime('%Y-%m', o."createdAt")
      ORDER BY month ASC
    ` as Array<{ month: string; revenue: number; orders: number }>

    return apiSuccess({
      stats: {
        totalProducts,
        activeProducts,
        totalOrders,
        recentOrders,
        pendingOrders,
        deliveredOrders,
        totalCustomers,
        revenue30d: revenue30d._sum.total || 0,
        revenue7d: revenue7d._sum.total || 0,
      },
      topProducts,
      recentOrders: recentOrderList,
      monthlyRevenue,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return apiError('Internal server error', 'INTERNAL_ERROR', 500)
  }
}
