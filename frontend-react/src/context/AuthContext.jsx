/**
 * ==============================================
 * AUTH CONTEXT
 * ==============================================
 * 
 * Context ini menyimpan state autentikasi secara global.
 * Semua komponen bisa mengakses user, login, logout, dll.
 * 
 * Menggunakan React Context API untuk state management.
 * 
 * State yang disimpan:
 * - user: data user yang sedang login
 * - token: JWT token
 * - isAuthenticated: status login
 * - isLoading: loading state saat check auth
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

// Buat context
const AuthContext = createContext(null);

/**
 * AUTH PROVIDER
 * ------------------------------------------
 * Komponen yang menyediakan auth context ke seluruh app.
 * Harus membungkus komponen-komponen yang butuh akses auth.
 */
export function AuthProvider({ children }) {
  // State untuk menyimpan data user
  const [user, setUser] = useState(null);
  
  // State untuk menyimpan token
  const [token, setToken] = useState(null);
  
  // State untuk cek apakah user sudah login
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // State untuk loading saat check auth
  const [isLoading, setIsLoading] = useState(true);

  /**
   * CHECK AUTH
   * ------------------------------------------
   * Dijalankan saat app pertama kali load.
   * Cek apakah ada token di localStorage dan masih valid.
   */
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setIsLoading(true);
    
    try {
      // Ambil token dari localStorage
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      
      // Jika tidak ada token, user belum login
      if (!savedToken || !savedUser) {
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      // Verifikasi token dengan API
      const response = await authApi.me();
      const userData = response.data.data;
      
      // Jika berhasil, set state
      setUser(userData);
      setToken(savedToken);
      setIsAuthenticated(true);
      
    } catch (error) {
      // Jika token invalid, hapus dari localStorage
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * LOGIN
   * ------------------------------------------
   * Fungsi untuk login user.
   * @param {string} email - Email user
   * @param {string} password - Password user
   */
  const login = async (email, password) => {
    // Panggil API login
    const response = await authApi.login(email, password);
    const { user: userData, token: userToken } = response.data.data;
    
    // Simpan ke localStorage
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    
    // Update state
    setUser(userData);
    setToken(userToken);
    setIsAuthenticated(true);
  };

  /**
   * LOGOUT
   * ------------------------------------------
   * Fungsi untuk logout user.
   */
  const logout = async () => {
    try {
      // Panggil API logout (opsional, hanya untuk logging)
      await authApi.logout();
    } catch (error) {
      // Tetap lanjut logout meski API error
      console.error('Logout API error:', error);
    }
    
    // Hapus dari localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Reset state
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
  };

  // Value yang akan di-share ke semua komponen
  const value = {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * USE AUTH HOOK
 * ------------------------------------------
 * Custom hook untuk mengakses auth context.
 * Penggunaan: const { user, login, logout } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

// ==============================================
// HELPER FUNCTIONS - Fungsi bantuan untuk cek role
// ==============================================

/**
 * Cek apakah user adalah Admin
 * @param {Object} user - Data user
 * @returns {boolean}
 */
export const isAdmin = (user) => {
  return user?.role?.name === 'Admin';
};

/**
 * Cek apakah user adalah Seller
 * @param {Object} user - Data user
 * @returns {boolean}
 */
export const isSeller = (user) => {
  return user?.role?.name === 'Seller';
};

/**
 * Cek apakah user adalah Pelanggan
 * @param {Object} user - Data user
 * @returns {boolean}
 */
export const isPelanggan = (user) => {
  return user?.role?.name === 'Pelanggan';
};

/**
 * Cek apakah user bisa menjual (Admin atau Seller)
 * @param {Object} user - Data user
 * @returns {boolean}
 */
export const canSell = (user) => {
  return isAdmin(user) || isSeller(user);
};
