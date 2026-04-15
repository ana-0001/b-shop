import { useAppSelector } from '../../app/hooks.js';
import { Card, Button, Badge } from '@b-shop/shared-ui';
import { User, Mail, Phone, Shield, Camera, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../app/hooks.js';
import { logout } from '../auth/store/authSlice.js';
import { motion } from 'framer-motion';

// ============================================================
// Profile Page
// ============================================================

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <div className="profile-page">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card padding="lg" className="profile-header-card">
          <div className="profile-header">
            <div className="profile-avatar">
              <div className="bui-avatar bui-avatar--xl">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <button className="profile-avatar__edit" aria-label="تغيير الصورة">
                <Camera size={16} />
              </button>
            </div>
            <div className="profile-info">
              <h2 className="profile-info__name">{user?.name || 'مستخدم'}</h2>
              <p className="profile-info__email">{user?.email || ''}</p>
              <Badge variant="py">{user?.role === 'admin' ? 'مدير' : 'عميل'}</Badge>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Profile Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card padding="lg" className="profile-details-card">
          <h3 className="profile-section-title">المعلومات الشخصية</h3>
          <div className="profile-details">
            <div className="profile-detail-item">
              <User size={18} />
              <div>
                <span className="profile-detail-label">الاسم</span>
                <span className="profile-detail-value">{user?.name || '—'}</span>
              </div>
            </div>
            <div className="profile-detail-item">
              <Mail size={18} />
              <div>
                <span className="profile-detail-label">البريد الإلكتروني</span>
                <span className="profile-detail-value">{user?.email || '—'}</span>
              </div>
            </div>
            <div className="profile-detail-item">
              <Phone size={18} />
              <div>
                <span className="profile-detail-label">رقم الهاتف</span>
                <span className="profile-detail-value">{user?.phone || 'غير محدد'}</span>
              </div>
            </div>
            <div className="profile-detail-item">
              <Shield size={18} />
              <div>
                <span className="profile-detail-label">الدور</span>
                <span className="profile-detail-value">{user?.role === 'admin' ? 'مدير النظام' : 'عميل'}</span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card padding="lg" className="profile-actions-card">
          <Button variant="danger" fullWidth onClick={handleLogout} leftIcon={<LogOut size={18} />}>
            تسجيل الخروج
          </Button>
        </Card>
      </motion.div>
    </div>
  );
}
