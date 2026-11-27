import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getDashboardPathForRole, useAuthSession } from '../../lib/auth';

export default function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation();
  const { authenticated, resolved, user } = useAuthSession();

  if (!resolved) {
    return (
      <div className="min-h-screen w-full bg-app flex items-center justify-center p-6">
        <div className="rounded-2xl border border-subtle bg-sidebar px-5 py-4 text-xs font-medium text-ink-secondary shadow-xl flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-brand animate-pulse" />
          <span>Verifying encrypted session...</span>
        </div>
      </div>
    );
  }

  if (!authenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
}
