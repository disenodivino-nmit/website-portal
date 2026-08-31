import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { PageLoader } from '../ui/LoadingSpinner';

export function AuthGuard({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader text="Loading your account..." />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function GuestGuard({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export function RoleGuard({ children, allowedRoles = [] }) {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader text="Checking permissions..." />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect to dashboard with access denied message
    return <Navigate to="/dashboard" replace state={{ accessDenied: true }} />;
  }

  return children;
}

export function FirstLoginGuard({ children }) {
  const { user, getFirstLogin, loading } = useAuth();

  if (loading) return <PageLoader />;

  if (user && getFirstLogin()) {
    return <Navigate to="/change-password" replace />;
  }

  return children;
}
