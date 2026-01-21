/**
 * ==============================================
 * DASHBOARD LAYOUT COMPONENT
 * ==============================================
 */

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Package, Users, LogOut, Menu, X, ChevronRight, LayoutDashboard, Store, ShoppingBag } from 'lucide-react';

function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userRole = user?.role?.name;
  const isAdmin = userRole === 'Admin';
  const isSeller = userRole === 'Seller';
  const isPelanggan = userRole === 'Pelanggan';
  const isAdminOrSeller = isAdmin || isSeller;

  const handleLogout = async () => {
    await logout();
    toast.success('Logout berhasil');
    navigate('/login');
  };

  // Dynamic navigation based on role
  const navigation = [
    // Admin/Seller see Panel
    ...(isAdminOrSeller ? [{ 
      name: 'Panel Produk', 
      href: '/admin/panel', 
      icon: Package 
    }] : []),
    // Admin only sees User Management
    ...(isAdmin ? [{ 
      name: 'Manajemen User', 
      href: '/users', 
      icon: Users 
    }] : []),
    // All users can access Shop
    { 
      name: 'Toko', 
      href: '/shop', 
      icon: Store 
    },
  ];

  // Pelanggan tidak pakai sidebar
  if (isPelanggan) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans">
        {/* Top Navigation untuk Pelanggan */}
        <nav className="bg-white shadow-sm border-b border-slate-200 fixed w-full z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              
              {/* Logo */}
              <Link to="/shop" className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-400 rounded-lg">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-slate-900">
                  Multiartha
                </span>
              </Link>
              
              {/* User Info and Logout */}
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-full">
                  <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-sm pr-2">
                    <p className="font-semibold text-slate-900 leading-none">{user?.name}</p>
                    <p className="text-xs text-slate-500 leading-none mt-1">Pembeli</p>
                  </div>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content tanpa sidebar */}
        <main className="pt-16 min-h-screen bg-slate-50">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* ==================== TOP NAVIGATION ==================== */}
      <nav className="bg-white shadow-sm border-b border-slate-200 fixed w-full z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            {/* Logo and Mobile Toggle */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
              
              <Link to={isAdminOrSeller ? '/admin/panel' : '/shop'} className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-400 rounded-lg">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-slate-900 hidden sm:block">
                  Multiartha
                </span>
              </Link>
            </div>
            
            {/* User Info and Logout */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-full">
                <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="text-sm pr-2">
                  <p className="font-semibold text-slate-900 leading-none">{user?.name}</p>
                  <p className="text-xs text-slate-500 leading-none mt-1">{user?.role?.name}</p>
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex pt-16">
        
        {/* ==================== SIDEBAR ==================== */}
        <aside className={`
          fixed inset-y-0 left-0 z-20 w-72 bg-white border-r border-slate-200
          transform transition-transform duration-300 ease-in-out pt-20
          md:translate-x-0 
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="flex flex-col h-full px-4">
            <div className="mb-6 px-4">
               <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Menu Utama</p>
            </div>
            
            <nav className="flex-1 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group
                      ${isActive
                        ? 'bg-slate-100 text-blue-400 shadow-lg shadow-slate-900/20'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      {item.name}
                    </div>
                    {isActive && <ChevronRight className="w-4 h-4 text-slate-500" />}
                  </Link>
                );
              })}
            </nav>
            
            <div className="mt-auto mb-6 p-4 rounded-xl bg-slate-50 border border-slate-100">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-900 shadow-sm border border-slate-100">
                     <LayoutDashboard className="w-5 h-5" />
                  </div>
                  <div>
                     <p className="text-sm font-semibold text-slate-900">Versi 1.0.0</p>
                     <p className="text-xs text-slate-500">Multiartha System</p>
                  </div>
               </div>
            </div>
          </div>
        </aside>

        {/* ==================== OVERLAY (mobile) ==================== */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-10 bg-slate-900/50 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ==================== MAIN CONTENT ==================== */}
        <main className="flex-1 md:ml-72 min-h-[calc(100vh-4rem)] bg-slate-50 transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
