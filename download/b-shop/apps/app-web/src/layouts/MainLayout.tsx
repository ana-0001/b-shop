import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks.js';
import { logout } from '../features/auth/store/authSlice.js';
import { useWindowSize } from '../shared/hooks/useWindowSize.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Package, ShoppingBag, Users, Settings, LogOut,
  Menu, X, Bell, Search, ChevronLeft, Moon, Sun, Globe
} from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '@b-shop/shared-ui';
import clsx from 'clsx';

// ============================================================
// Navigation Items
// ============================================================

const navItems = [
  { path: '/dashboard', label: 'لوحة التحكم', icon: Home },
  { path: '/products', label: 'المنتجات', icon: Package },
  { path: '/orders', label: 'الطلبات', icon: ShoppingBag },
  { path: '/profile', label: 'الملف الشخصي', icon: Users },
];

const bottomNavItems = [
  { path: '/dashboard', label: 'الرئيسية', icon: Home },
  { path: '/products', label: 'المنتجات', icon: Package },
  { path: '/orders', label: 'الطلبات', icon: ShoppingBag },
  { path: '/profile', label: 'حسابي', icon: Users },
];

// ============================================================
// Main Layout
// ============================================================

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { isMobile } = useWindowSize();
  const { toggleTheme, resolvedTheme, toggleDirection } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  const currentPath = location.pathname;
  const currentNav = navItems.find((n) => currentPath.startsWith(n.path));
  const pageTitle = currentNav?.label || 'لوحة التحكم';

  return (
    <div className="main-layout">
      {/* ─── Sidebar (Desktop) ────────────────────── */}
      {!isMobile && (
        <aside className="main-sidebar">
          <div className="main-sidebar__header">
            <Link to="/dashboard" className="main-sidebar__logo">
              <div className="main-sidebar__logo-icon">B</div>
              <span className="main-sidebar__logo-text">B-shop</span>
            </Link>
          </div>

          <nav className="main-sidebar__nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={clsx('main-sidebar__link', { 'main-sidebar__link--active': isActive })}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="main-sidebar__footer">
            <div className="main-sidebar__user">
              <div className="bui-avatar bui-avatar--sm">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="main-sidebar__user-info">
                <span className="main-sidebar__user-name">{user?.name || 'مستخدم'}</span>
                <span className="main-sidebar__user-email">{user?.email || ''}</span>
              </div>
            </div>
            <button className="main-sidebar__logout" onClick={handleLogout} aria-label="تسجيل الخروج">
              <LogOut size={18} />
            </button>
          </div>
        </aside>
      )}

      {/* ─── Mobile Sidebar Overlay ───────────────── */}
      <AnimatePresence>
        {sidebarOpen && isMobile && (
          <>
            <motion.div
              className="main-sidebar-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              className="main-sidebar main-sidebar--mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              <div className="main-sidebar__header">
                <Link to="/dashboard" className="main-sidebar__logo" onClick={() => setSidebarOpen(false)}>
                  <div className="main-sidebar__logo-icon">B</div>
                  <span className="main-sidebar__logo-text">B-shop</span>
                </Link>
                <button onClick={() => setSidebarOpen(false)} aria-label="إغلاق">
                  <X size={20} />
                </button>
              </div>
              <nav className="main-sidebar__nav">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath.startsWith(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={clsx('main-sidebar__link', { 'main-sidebar__link--active': isActive })}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ─── Main Content ─────────────────────────── */}
      <main className="main-content">
        {/* ─── Header ─────────────────────────── */}
        <header className="main-header">
          <div className="main-header__left">
            {isMobile && (
              <button className="main-header__menu-btn" onClick={() => setSidebarOpen(true)} aria-label="القائمة">
                <Menu size={22} />
              </button>
            )}
            {!isMobile || !currentNav ? null : null}
            <h1 className="main-header__title">{pageTitle}</h1>
          </div>
          <div className="main-header__actions">
            <button className="main-header__action-btn" onClick={toggleTheme} aria-label="تبديل المظهر">
              {resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="main-header__action-btn" aria-label="الإشعارات">
              <Bell size={20} />
            </button>
            <div className="bui-avatar bui-avatar--sm" style={{ cursor: 'pointer' }}>
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        {/* ─── Page Content ───────────────────── */}
        <div className="main-content__body">
          <Outlet />
        </div>
      </main>

      {/* ─── Bottom Nav (Mobile) ─────────────────────── */}
      {isMobile && (
        <nav className="mobile-bottom-nav">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx('mobile-bottom-nav__item', { 'mobile-bottom-nav__item--active': isActive })}
              >
                <Icon size={22} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
