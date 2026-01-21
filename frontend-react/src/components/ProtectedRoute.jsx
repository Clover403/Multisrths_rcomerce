/**
 * ==============================================
 * PROTECTED ROUTE COMPONENT
 * ==============================================
 * 
 * Komponen ini melindungi halaman yang membutuhkan login.
 * Jika user belum login, redirect ke halaman login.
 * 
 * Cara pakai:
 * <ProtectedRoute>
 *   <HalamanYangDilindungi />
 * </ProtectedRoute>
 * 
 * Bisa juga dengan role tertentu:
 * <ProtectedRoute allowedRoles={['Admin']}>
 *   <HalamanAdminOnly />
 * </ProtectedRoute>
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const userRole = user?.role?.name;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If specific roles are required, check authorization
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(userRole)) {
      // Redirect based on user's role
      if (userRole === 'Admin' || userRole === 'Seller') {
        return <Navigate to="/admin/panel" replace />;
      }
      return <Navigate to="/shop" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
