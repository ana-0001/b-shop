import { Link, useNavigate, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks.js';

// ============================================================
// Auth Guard — Redirect authenticated users away from auth pages
// ============================================================

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

// ============================================================
// Protected Route — Redirect unauthenticated users to login
// ============================================================

export function ProtectedRoute() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
