import { Outlet, Navigate, useLocation } from 'react-router-dom';

// ============================================================
// Auth Layout — centered card layout for auth pages
// ============================================================

export default function AuthLayout() {
  // Auth pages handle their own guards
  return (
    <div className="auth-layout">
      <div className="auth-layout__container">
        <Outlet />
      </div>
    </div>
  );
}
