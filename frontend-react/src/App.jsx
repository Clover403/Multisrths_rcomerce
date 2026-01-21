/**
 * ==============================================
 * MAIN APP COMPONENT
 * ==============================================
 * 
 * Komponen utama aplikasi yang mengatur:
 * - Routing (navigasi antar halaman)
 * - Auth Provider (context untuk autentikasi)
 * - Toast notifications
 * - Role-based redirects
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UsersPage from './pages/UsersPage';
import AdminPanelPage from './pages/AdminPanelPage';
import AdminProductDetailPage from './pages/AdminProductDetailPage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';

// Component to handle role-based redirect from root
function RoleBasedRedirect() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  const role = user?.role?.name;
  
  if (role === 'Admin' || role === 'Seller') {
    return <Navigate to="/admin/panel" replace />;
  }
  
  return <Navigate to="/shop" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#0f172a',
              color: '#fff',
              borderRadius: '12px',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Admin/Seller Routes */}
          <Route 
            path="/admin/panel" 
            element={
              <ProtectedRoute allowedRoles={['Admin', 'Seller']}>
                <AdminPanelPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/products/:id" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminProductDetailPage />
              </ProtectedRoute>
            } 
          />
          
          {/* User Management - Admin Only */}
          <Route 
            path="/users" 
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <UsersPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Shop Routes - All authenticated users */}
          <Route 
            path="/shop" 
            element={
              <ProtectedRoute>
                <ShopPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/shop/products/:id" 
            element={
              <ProtectedRoute>
                <ProductDetailPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Legacy route redirect */}
          <Route 
            path="/inventory" 
            element={
              <ProtectedRoute>
                <RoleBasedRedirect />
              </ProtectedRoute>
            } 
          />
          
          {/* Root - Role based redirect */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <RoleBasedRedirect />
              </ProtectedRoute>
            } 
          />
          
          {/* 404 - Redirect to role-based home */}
          <Route 
            path="*" 
            element={
              <ProtectedRoute>
                <RoleBasedRedirect />
              </ProtectedRoute>
            } 
          />
        </Routes>
        
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
