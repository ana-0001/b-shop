'use client'

import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from '@/lib/useTranslation'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Search,
  ShoppingCart,
  Loader2,
  Eye,
  Package,
} from 'lucide-react'
import { toast } from 'sonner'

interface OrderItem {
  id: string
  productName: string
  productImage: string | null
  price: number
  quantity: number
  total: number
}

interface Order {
  id: string
  orderNumber: string
  total: number
  subtotal: number
  tax: number
  shipping: number
  status: string
  paymentStatus: string
  paymentMethod: string | null
  createdAt: string
  user?: { id: string; name: string; email: string }
  items: OrderItem[]
}

export function OrdersPage() {
  const { t } = useTranslation()
  const { user, locale: appLocale } = useAppStore()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const isAdmin = user?.role === 'admin'
  const dateLocale = appLocale === 'ar' ? 'ar-SA' : 'en-US'

  const formatCurrency = (amount: number) =>
    `${t('common.currency')}${amount.toLocaleString(dateLocale, { minimumFractionDigits: 2 })}`

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.get<Order[]>('/api/orders', {
        page: '1',
        limit: '50',
        ...(statusFilter && { status: statusFilter }),
      })

      if (data.success) {
        setOrders(data.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      toast.error(t('orders.loadFailed'))
    } finally {
      setLoading(false)
    }
  }, [statusFilter, t])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const openDetail = (order: Order) => {
    setSelectedOrder(order)
    setDetailOpen(true)
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const data = await api.put(`/api/orders/${orderId}`, { status: newStatus })

      if (data.success) {
        toast.success(t('orders.orderStatusUpdated'))
        fetchOrders()
        setDetailOpen(false)
      } else {
        toast.error(data.error?.message || t('orders.orderStatusFailed'))
      }
    } catch {
      toast.error(t('errors.500Desc'))
    }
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

  const getPaymentStatusText = (paymentStatus: string) => {
    const map: Record<string, string> = {
      paid: t('orders.delivered'),
      pending: t('orders.pending'),
      failed: t('orders.cancelled'),
      refunded: t('orders.cancelled'),
    }
    return map[paymentStatus] || paymentStatus
  }

  const filteredOrders = search
    ? orders.filter(o =>
        o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        o.user?.name.toLowerCase().includes(search.toLowerCase())
      )
    : orders

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">{t('orders.title')}</h2>
        <p className="text-muted-foreground mt-1">{t('orders.totalOrders', { count: orders.length })}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ps-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v === 'all' ? '' : v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t('orders.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all')}</SelectItem>
            <SelectItem value="pending">{t('orders.pending')}</SelectItem>
            <SelectItem value="confirmed">{t('orders.confirmed')}</SelectItem>
            <SelectItem value="processing">{t('orders.processing')}</SelectItem>
            <SelectItem value="shipped">{t('orders.shipped')}</SelectItem>
            <SelectItem value="delivered">{t('orders.delivered')}</SelectItem>
            <SelectItem value="cancelled">{t('orders.cancelled')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <ShoppingCart className="w-12 h-12 mb-4 opacity-50" />
              <p>{t('orders.noOrders')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('orders.orderNumber')}</TableHead>
                  {isAdmin && <TableHead>{t('dashboard.customer')}</TableHead>}
                  <TableHead>{t('dashboard.date')}</TableHead>
                  <TableHead>{t('orders.items')}</TableHead>
                  <TableHead>{t('dashboard.amount')}</TableHead>
                  <TableHead>{t('dashboard.status')}</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      #{order.orderNumber}
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <div>
                          <div className="font-medium">{order.user?.name}</div>
                          <div className="text-xs text-muted-foreground">{order.user?.email}</div>
                        </div>
                      </TableCell>
                    )}
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(order.createdAt).toLocaleDateString(dateLocale, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{order.items?.length || 0}</span>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(order.total)}</TableCell>
                    <TableCell>
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(order)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('orders.orderDetails')}</DialogTitle>
            <DialogDescription>
              {selectedOrder && `#${selectedOrder.orderNumber}`}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <div>
                  <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(selectedOrder.status)}`}>
                    {getStatusText(selectedOrder.status)}
                  </span>
                </div>
                {isAdmin && selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                  <Select onValueChange={(v) => updateOrderStatus(selectedOrder.id, v)}>
                    <SelectTrigger className="w-[160px] h-8 text-xs">
                      <SelectValue placeholder={t('orders.updateStatus')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="confirmed">{t('orders.confirmed')}</SelectItem>
                      <SelectItem value="processing">{t('orders.processing')}</SelectItem>
                      <SelectItem value="shipped">{t('orders.shipped')}</SelectItem>
                      <SelectItem value="delivered">{t('orders.delivered')}</SelectItem>
                      <SelectItem value="cancelled">{t('orders.cancelled')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">{t('dashboard.date')}</span>
                  <p className="font-medium">
                    {new Date(selectedOrder.createdAt).toLocaleDateString(dateLocale, {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                {selectedOrder.paymentMethod && (
                  <div>
                    <span className="text-muted-foreground">{t('orders.paymentMethod')}</span>
                    <p className="font-medium capitalize">
                      {selectedOrder.paymentMethod.replace(/_/g, ' ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Items */}
              <div>
                <h4 className="font-medium mb-2">{t('orders.items')}</h4>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                      <div className="w-10 h-10 rounded bg-muted flex items-center justify-center flex-shrink-0">
                        <Package className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{item.productName}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatCurrency(item.price)} × {item.quantity}
                        </div>
                      </div>
                      <div className="font-medium text-sm">{formatCurrency(item.total)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="border-t border-border pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('orders.subtotalLabel')}</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('orders.taxLabel')}</span>
                  <span>{formatCurrency(selectedOrder.tax)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('orders.shippingLabel')}</span>
                  <span>{formatCurrency(selectedOrder.shipping)}</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-border pt-2">
                  <span>{t('dashboard.amount')}</span>
                  <span>{formatCurrency(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
