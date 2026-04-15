import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Spinner } from '@b-shop/shared-ui';
import MainLayout from '../layouts/MainLayout.js';
import AuthLayout from '../layouts/AuthLayout.js';
import { GuestGuard, ProtectedRoute } from '../shared/components/RouteGuards.js';

// Lazy load pages
const SplashPage = lazy(() => import('../features/auth/pages/SplashPage.js'));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage.js'));
const SignUpPage = lazy(() => import('../features/auth/pages/SignUpPage.js'));
const ForgotPasswordPage = lazy(() => import('../features/auth/pages/ForgotPasswordPage.js'));
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage.js'));
const ProductsPage = lazy(() => import('../features/products/ProductsPage.js'));
const OrdersPage = lazy(() => import('../features/orders/OrdersPage.js'));
const ProfilePage = lazy(() => import('../features/profile/ProfilePage.js'));
const Error404Page = lazy(() => import('../shared/components/Error404Page.js'));

function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="flex-center" style={{ minHeight: '100vh' }}>
        <Spinner size="lg" />
      </div>
    }>
      {children}
    </Suspense>
  );
}

// ============================================================
// Router Configuration
// ============================================================

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LazyPage><SplashPage /></LazyPage>,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <GuestGuard><LazyPage><LoginPage /></LazyPage></GuestGuard>,
      },
      {
        path: '/signup',
        element: <GuestGuard><LazyPage><SignUpPage /></LazyPage></GuestGuard>,
      },
      {
        path: '/forgot-password',
        element: <GuestGuard><LazyPage><ForgotPasswordPage /></LazyPage></GuestGuard>,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: '/dashboard', element: <LazyPage><DashboardPage /></LazyPage> },
          { path: '/products', element: <LazyPage><ProductsPage /></LazyPage> },
          { path: '/orders', element: <LazyPage><OrdersPage /></LazyPage> },
          { path: '/profile', element: <LazyPage><ProfilePage /></LazyPage> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <LazyPage><Error404Page /></LazyPage>,
  },
]);
