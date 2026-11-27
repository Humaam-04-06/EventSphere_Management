import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getDashboardPathForRole, useAuthSession } from '../../lib/auth';

export default function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation();
  const { authenticated, user } = useAuthSession();

  if (!authenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
}
