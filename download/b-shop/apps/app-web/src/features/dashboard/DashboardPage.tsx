import { motion } from 'framer-motion';
import { useAppSelector } from '../../app/hooks.js';
import { useEffect, useState } from 'react';
import { Card, Badge, Spinner } from '@b-shop/shared-ui';
import { ShoppingBag, DollarSign, Package, Users, ArrowUpRight } from 'lucide-react';
import { formatCurrency, formatDate, formatOrderId } from '@b-shop/utils';
import { Link } from 'react-router-dom';
import { useWindowSize } from '../../shared/hooks/useWindowSize.js';

// ============================================================
// Dashboard Page
// ============================================================

interface OrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  status: string;
  total: number;
  createdAt: string;
}

interface DashboardStats {
  totalSales: number;
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  recentOrders: OrderItem[];
}

const statusMap: Record<string, { color: string; label: string }> = {
  pending: { color: 'war', label: 'قيد الانتظار' },
  processing: { color: 'inf', label: 'جاري المعالجة' },
  shipped: { color: 'inf', label: 'تم الشحن' },
  delivered: { color: 'ok', label: 'تم التوصيل' },
  cancelled: { color: 'err', label: 'ملغي' },
};

export default function DashboardPage() {
  const { accessToken } = useAppSelector((s) => s.auth);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { isMobile } = useWindowSize();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || '/api/v1'}/orders/stats`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const data = await res.json();
        if (data.success) setStats(data.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [accessToken]);

  const statCards = [
    { label: 'إجمالي المبيعات', value: stats?.totalSales ?? 0, icon: ShoppingBag, color: 'py' },
    { label: 'الإيرادات', value: stats?.totalRevenue ?? 0, icon: DollarSign, color: 'ok', format: true },
    { label: 'الطلبات', value: stats?.totalOrders ?? 0, icon: Package, color: 'inf' },
    { label: 'العملاء', value: stats?.totalCustomers ?? 0, icon: Users, color: 'at' },
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bui-card p-lg">
            <div className="bui-skeleton bui-skeleton--text" style={{ width: '60%' }} />
            <div className="bui-skeleton bui-skeleton--text" style={{ width: '80%', height: '32px' }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Stats Grid */}
      <div className="dashboard-stats">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="dashboard-stat-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <div className="dashboard-stat-card__content">
                  <div className={`dashboard-stat-card__icon dashboard-stat-card__icon--${stat.color}`}>
                    <Icon size={22} />
                  </div>
                  <div className="dashboard-stat-card__info">
                    <span className="dashboard-stat-card__label">{stat.label}</span>
                    <span className="dashboard-stat-card__value">
                      {stat.format ? formatCurrency(stat.value as number) : (stat.value as number).toLocaleString()}
                    </span>
                  </div>
                  <ArrowUpRight size={18} className="dashboard-stat-card__trend" />
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="dashboard-recent">
        <div className="dashboard-recent__header">
          <h2 className="dashboard-recent__title">آخر الطلبات</h2>
          <Link to="/orders" className="auth-link">عرض الكل</Link>
        </div>

        {stats?.recentOrders && stats.recentOrders.length > 0 ? (
          <div className="dashboard-orders-list">
            {stats.recentOrders.map((order) => {
              const status = statusMap[order.status] || statusMap.pending;
              return (
                <Card key={order.id} padding="md" className="dashboard-order-card">
                  <div className="dashboard-order-card__top">
                    <div className="bui-avatar bui-avatar--sm">
                      {order.customerName.charAt(0)}
                    </div>
                    <div className="dashboard-order-card__info">
                      <span className="dashboard-order-card__id">{formatOrderId(order.id)}</span>
                      <span className="dashboard-order-card__customer">{order.customerName}</span>
                    </div>
                    <Badge variant={status.color as any}>{status.label}</Badge>
                  </div>
                  <div className="dashboard-order-card__bottom">
                    <span className="dashboard-order-card__date">{formatDate(order.createdAt)}</span>
                    <span className="dashboard-order-card__amount">{formatCurrency(order.total)}</span>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <div className="bui-empty">
              <p className="bui-empty__description">لم يتم تسجيل أي طلبات بعد</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
