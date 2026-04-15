'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/lib/useTranslation'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api-client'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'

interface DashboardStats {
  totalProducts: number
  activeProducts: number
  totalOrders: number
  recentOrders: number
  pendingOrders: number
  deliveredOrders: number
  totalCustomers: number
  revenue30d: number
  revenue7d: number
}

interface MonthlyRevenue {
  month: string
  revenue: number
  orders: number
}

interface RecentOrder {
  id: string
  orderNumber: string
  total: number
  status: string
  createdAt: string
  user: { name: string; email: string }
}

export function DashboardPage() {
  const { t } = useTranslation()
  const { user } = useAppStore()
  const dateLocale = useAppStore(s => s.locale) === 'ar' ? 'ar-SA' : 'en-US'
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [userStats, setUserStats] = useState<{ totalOrders: number; totalSpent: number } | null>(null)
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([])
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const data = await api.get<{
          stats: DashboardStats
          monthlyRevenue: MonthlyRevenue[]
          recentOrders: RecentOrder[]
          totalOrders: number
          totalSpent: number
        }>('/api/dashboard')

        if (data.success) {
          if (user?.role === 'admin') {
            setStats(data.data!.stats)
            setMonthlyRevenue((data.data!.monthlyRevenue as MonthlyRevenue[]) || [])
            setRecentOrders((data.data!.recentOrders as RecentOrder[]) || [])
          } else {
            setUserStats({ totalOrders: data.data!.totalOrders, totalSpent: data.data!.totalSpent })
          }
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [user?.role])

  const formatCurrency = (amount: number) => {
    return `${t('common.currency')}${amount.toLocaleString(dateLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(dateLocale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      processing: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    }
    return colors[status] || colors.pending
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      pending: t('orders.pending'),
      confirmed: t('orders.confirmed'),
      processing: t('orders.processing'),
      shipped: t('orders.shipped'),
      delivered: t('orders.delivered'),
      cancelled: t('orders.cancelled'),
    }
    return map[status] || status
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-24 mb-4" />
              <div className="h-8 bg-muted rounded w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats && !userStats) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {t('common.noData')}
      </div>
    )
  }

  const statCards = [
    {
      title: t('dashboard.revenue'),
      value: formatCurrency(stats.revenue30d),
      description: `${t('dashboard.weekly')}: ${formatCurrency(stats.revenue7d)}`,
      icon: DollarSign,
      trend: stats.revenue7d > 0 ? 'up' as const : 'down' as const,
    },
    {
      title: t('dashboard.orders'),
      value: stats.totalOrders.toString(),
      description: `${stats.pendingOrders} ${t('orders.pending')}`,
      icon: ShoppingCart,
      trend: 'up' as const,
    },
    {
      title: t('products.title'),
      value: stats.activeProducts.toString(),
      description: `${stats.totalProducts} ${t('products.title').toLowerCase()}`,
      icon: Package,
      trend: 'up' as const,
    },
    {
      title: t('dashboard.customers'),
      value: stats.totalCustomers.toString(),
      description: `${stats.deliveredOrders} ${t('orders.delivered')}`,
      icon: Users,
      trend: 'up' as const,
    },
  ]

  // User dashboard (non-admin)
  if (!loading && user?.role !== 'admin' && userStats) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">{t('dashboard.welcome')}, {user?.name}</h2>
          <p className="text-muted-foreground mt-1">{t('dashboard.welcomeDesc')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <ShoppingCart className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="text-2xl font-bold">{userStats.totalOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">{t('dashboard.yourOrders')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div className="text-2xl font-bold">{formatCurrency(userStats.totalSpent)}</div>
              <p className="text-xs text-muted-foreground mt-1">{t('dashboard.totalSpent')}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold">{t('dashboard.welcome')}, {user?.name} 👋</h2>
        <p className="text-muted-foreground mt-1">
          {t('dashboard.welcomeDesc')}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  {card.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('dashboard.revenueOverview')}</CardTitle>
            <CardDescription>{t('dashboard.revenueDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--card-foreground))',
                    }}
                    formatter={(value: number) => [formatCurrency(value), t('dashboard.revenueLabel')]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Orders trend chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('dashboard.ordersTrend')}</CardTitle>
            <CardDescription>{t('dashboard.ordersTrendDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--card-foreground))',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="orders"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('dashboard.recentOrders')}</CardTitle>
          <CardDescription>{t('dashboard.latestOrdersDesc')}</CardDescription>
        </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-start pb-3 font-medium text-muted-foreground">{t('dashboard.orderId')}</th>
                    <th className="text-start pb-3 font-medium text-muted-foreground">{t('dashboard.customer')}</th>
                    <th className="text-start pb-3 font-medium text-muted-foreground">{t('dashboard.date')}</th>
                    <th className="text-start pb-3 font-medium text-muted-foreground">{t('dashboard.amount')}</th>
                    <th className="text-start pb-3 font-medium text-muted-foreground">{t('dashboard.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                      <td className="py-3 font-mono text-xs">#{order.orderNumber}</td>
                      <td className="py-3">
                        <div>
                          <div className="font-medium">{order.user.name}</div>
                          <div className="text-xs text-muted-foreground">{order.user.email}</div>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
                      <td className="py-3 font-medium">{formatCurrency(order.total)}</td>
                      <td className="py-3">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
    </div>
  )
}
