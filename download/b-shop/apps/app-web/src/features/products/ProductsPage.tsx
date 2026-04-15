import { useEffect, useState } from 'react';
import { useAppSelector } from '../../app/hooks.js';
import { Card, Badge, Spinner } from '@b-shop/shared-ui';
import { formatCurrency, formatDate, formatOrderId } from '@b-shop/utils';
import { motion } from 'framer-motion';
import { Package, Search, Filter, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

// ============================================================
// Products Page
// ============================================================

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice: number | null;
  stock: number;
  category: string;
  status: string;
  images: string[];
  createdAt: string;
}

export default function ProductsPage() {
  const { accessToken } = useAppSelector((s) => s.auth);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [accessToken, search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ limit: '20' });
      if (search) params.set('search', search);
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api/v1'}/products?${params}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.success) setProducts(data.data);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="products-page">
      {/* Header */}
      <div className="products-page__header">
        <div className="products-page__search">
          <Search size={18} />
          <input
            type="text"
            placeholder="بحث عن منتج..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="products-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} padding="md">
              <div className="bui-skeleton" style={{ height: '160px', borderRadius: '8px', marginBottom: '12px' }} />
              <div className="bui-skeleton bui-skeleton--text" />
              <div className="bui-skeleton bui-skeleton--text" style={{ width: '50%' }} />
            </Card>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="products-grid">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card hoverable padding="none" className="product-card">
                <div className="product-card__image">
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} />
                  ) : (
                    <div className="product-card__placeholder">
                      <Package size={40} />
                    </div>
                  )}
                  <Badge variant={product.status === 'active' ? 'ok' : 'war'}>
                    {product.status === 'active' ? 'نشط' : product.status === 'draft' ? 'مسودة' : 'مؤرشف'}
                  </Badge>
                </div>
                <div className="product-card__body">
                  <h3 className="product-card__name">{product.name}</h3>
                  <p className="product-card__category">{product.category}</p>
                  <div className="product-card__footer">
                    <span className="product-card__price">{formatCurrency(product.price)}</span>
                    <span className="product-card__stock">
                      {product.stock > 0 ? `${product.stock} في المخزون` : 'نفذ'}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card>
          <div className="bui-empty">
            <div className="bui-empty__icon">📦</div>
            <h3 className="bui-empty__title">لا توجد منتجات</h3>
            <p className="bui-empty__description">لم يتم إضافة أي منتجات بعد</p>
          </div>
        </Card>
      )}
    </div>
  );
}
