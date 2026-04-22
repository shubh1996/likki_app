import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { usePhoneAuth } from '../context/PhoneAuthContext';
import { Loader } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * ProtectedRoute component that ensures user is authenticated
 * If not authenticated, redirects to /login with return URL
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = usePhoneAuth();
  const location = useLocation();

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname, requiresLogin: true }}
        replace
      />
    );
  }

  // Authenticated but user profile still loading
  if (!user || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage-50 to-mint-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-10 h-10 animate-spin text-sage-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
