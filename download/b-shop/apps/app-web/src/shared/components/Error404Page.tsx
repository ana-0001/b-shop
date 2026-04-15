import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, AlertTriangle } from 'lucide-react';
import { Button } from '@b-shop/shared-ui';

// ============================================================
// Error 404 Page
// ============================================================

export default function Error404Page() {
  return (
    <div className="error-page">
      <motion.div
        className="error-page__content"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="error-page__icon">
          <AlertTriangle size={64} />
        </div>
        <h1 className="error-page__code">404</h1>
        <h2 className="error-page__title">الصفحة غير موجودة</h2>
        <p className="error-page__description">
          لا يمكن العثور على هذه الصفحة. ربما تم حذفها أو تغيير عنوانها.
        </p>
        <Link to="/dashboard">
          <Button variant="primary" size="lg" leftIcon={<Home size={18} />}>
            العودة للرئيسية
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
