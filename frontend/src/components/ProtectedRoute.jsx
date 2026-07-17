import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, allowedRoles, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  const finalRoles = allowedRoles || roles;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="relative flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-brand-100 border-t-brand-500 animate-spin"></div>
          <p className="mt-4 text-sm font-medium text-slate-500">Securing your connection...</p>
        </div>
      </div>
    );
  }

  // User is not authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if role authorization matches route access requirements
  if (finalRoles && !finalRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
