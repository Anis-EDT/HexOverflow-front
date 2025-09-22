// src/components/auth/ProtectedRoute.tsx
// Fixed version that works with your existing useCurrentUser hook

import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Dice6 } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useCurrentUser } from '../../hooks/userAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'player' | 'dm' | 'admin';
  requireAuth?: boolean;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole,
  requireAuth = true,
  redirectTo = '/login'
}) => {
  const location = useLocation();
  const { isAuthenticated, user, setUser, clearAuth } = useAuthStore();
  
  // Only call useCurrentUser when auth is required AND user is authenticated
  const shouldFetchUser = requireAuth && isAuthenticated;
  
  // Conditionally call the hook - React Query will handle the enabled option
  const userQuery = useCurrentUser();
  
  // Extract data only if we should be fetching - with proper typing
  const data = shouldFetchUser ? userQuery.data : undefined;
  const isLoading = shouldFetchUser ? userQuery.isLoading : false;
  const error = shouldFetchUser ? userQuery.error : null;

  // Update user data when query succeeds
  useEffect(() => {
    if (data && typeof data === 'object' && 'user' in data && data.user) {
      setUser(data.user as any); // Type assertion since we know the structure
    }
  }, [data, setUser]);

  // Clear auth if query fails (only when auth is required)
  useEffect(() => {
    if (error && requireAuth) {
      clearAuth();
    }
  }, [error, clearAuth, requireAuth]);

  // Handle public routes first (login/register pages)
  if (!requireAuth) {
    // If user is authenticated and trying to access public route, redirect to dashboard
    if (isAuthenticated) {
      return <Navigate to="/dashboard" replace />;
    }
    // Allow access to public route
    return <>{children}</>;
  }

  // For protected routes, show loading if checking auth
  if (requireAuth && isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="bg-purple-600 p-4 rounded-full mx-auto w-16 h-16 flex items-center justify-center">
            <Dice6 className="h-8 w-8 text-white animate-spin" />
          </div>
          <div className="text-white">
            <h2 className="text-xl font-semibold">Loading...</h2>
            <p className="text-slate-300 text-sm">Checking authentication</p>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated (for protected routes)
  if (requireAuth && (!isAuthenticated || error)) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check role requirements (only for authenticated users)
  if (requireAuth && requiredRole && user?.role !== requiredRole) {
    // Allow admin to access everything, otherwise check specific role
    const hasPermission = user?.role === 'admin' || user?.role === requiredRole;
    if (!hasPermission) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children}</>;
};

// Higher-order component for DM-only routes
export const DMRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute requiredRole="dm">
      {children}
    </ProtectedRoute>
  );
};

// Higher-order component for Admin-only routes
export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute requiredRole="admin">
      {children}
    </ProtectedRoute>
  );
};

// Higher-order component for public routes (login/register)
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute requireAuth={false}>
      {children}
    </ProtectedRoute>
  );
};