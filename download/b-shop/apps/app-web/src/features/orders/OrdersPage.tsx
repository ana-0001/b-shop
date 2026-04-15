import { useEffect, useState } from 'react';
import { useAppSelector } from '../../app/hooks.js';
import { Card, Badge, Spinner } from '@b-shop/shared-ui';
import { formatCurrency, formatDate, formatOrderId } from '@b-shop/utils';
import { motion } from 'framer-motion';
import { ShoppingBag, Search, Eye, MoreHorizontal } from 'lucide-react';

// ============================================================
// Orders Page
// ============================================================

interface OrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: string;
  total: number;
  createdAt: string;
}

const statusMap: Record<string, { color: string; label: string }> = {
  pending: { color: 'war', label: 'قيد الانتظار' },
  processing: { color: 'inf', label: 'جاري المعالجة' },
  shipped: { color: 'inf', label: 'تم الشحن' },
  delivered: { color: 'ok', label: 'تم التوصيل' },
  cancelled: { color: 'err', label: 'ملغي' },
};

const statusFilters = [
  { value: '', label: 'الكل' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'processing', label: 'جاري المعالجة' },
  { value: 'delivered', label: 'تم التوصيل' },
  { value: 'cancelled', label: 'ملغي' },
];

export default function OrdersPage() {
  const { accessToken } = useAppSelector((s) => s.auth);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [accessToken, activeFilter, search]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ limit: '20' });
      if (activeFilter) params.set('status', activeFilter);
      if (search) params.set('search', search);
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api/v1'}/orders?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.success) setOrders(data.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="orders-page">
      {/* Header */}
      <div className="orders-page__header">
        <div className="orders-page__search">
          <Search size={18} />
          <input
            type="text"
            placeholder="بحث برقم الطلب أو اسم العميل..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Status Filters */}
      <div className="orders-filters">
        {statusFilters.map((filter) => (
          <button
            key={filter.value}
            className={`orders-filter-btn ${activeFilter === filter.value ? 'orders-filter-btn--active' : ''}`}
            onClick={() => setActiveFilter(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="orders-list">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} padding="md">
              <div className="bui-skeleton bui-skeleton--text" style={{ width: '30%' }} />
              <div className="bui-skeleton bui-skeleton--text" style={{ width: '60%' }} />
            </Card>
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="orders-list">
          {orders.map((order, index) => {
            const status = statusMap[order.status] || statusMap.pending;
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card padding="md" hoverable className="order-card">
                  <div className="order-card__top">
                    <div className="bui-avatar bui-avatar--sm">
                      {order.customerName.charAt(0)}
                    </div>
                    <div className="order-card__info">
                      <span className="order-card__id">{formatOrderId(order.id)}</span>
                      <span className="order-card__customer">{order.customerName}</span>
                    </div>
                    <Badge variant={status.color as any}>{status.label}</Badge>
                  </div>
                  <div className="order-card__bottom">
                    <span className="order-card__date">{formatDate(order.createdAt)}</span>
                    <span className="order-card__amount">{formatCurrency(order.total)}</span>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="bui-empty">
            <div className="bui-empty__icon">📋</div>
            <h3 className="bui-empty__title">لا توجد طلبات</h3>
            <p className="bui-empty__description">
              {activeFilter ? 'لا توجد طلبات بهذه الحالة' : 'لم يتم تسجيل أي طلبات بعد'}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
