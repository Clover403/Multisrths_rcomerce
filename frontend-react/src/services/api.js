/**
 * ==============================================
 * API SERVICE
 * ==============================================
 * 
 * File ini berisi konfigurasi axios dan semua
 * fungsi untuk berkomunikasi dengan backend API.
 * 
 * Menggunakan axios untuk HTTP requests dengan:
 * - Base URL dari environment variable
 * - Interceptor untuk menambahkan token ke header
 * - Interceptor untuk handle error 401 (unauthorized)
 */

import axios from 'axios';

// Base URL untuk API backend
// Bisa diubah di file .env dengan VITE_API_URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Buat instance axios dengan konfigurasi default
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * REQUEST INTERCEPTOR
 * ------------------------------------------
 * Dijalankan SEBELUM setiap request dikirim.
 * Fungsi: Menambahkan token JWT ke header Authorization
 */
api.interceptors.request.use(
  (config) => {
    // Ambil token dari localStorage
    const token = localStorage.getItem('token');
    
    // Jika ada token, tambahkan ke header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * RESPONSE INTERCEPTOR
 * ------------------------------------------
 * Dijalankan SETELAH setiap response diterima.
 * Fungsi: Handle error 401 (token expired/invalid)
 */
api.interceptors.response.use(
  (response) => response,  // Jika sukses, langsung return
  (error) => {
    // Jika error 401 (Unauthorized), logout user
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Export instance axios
export default api;

// ==============================================
// AUTH API - Fungsi untuk autentikasi
// ==============================================

export const authApi = {
  /**
   * Login user
   * @param {string} email - Email user
   * @param {string} password - Password user
   * @returns {Promise} Response dari server
   */
  login: (email, password) => {
    return api.post('/auth/login', { email, password });
  },

  /**
   * Logout user
   * @returns {Promise} Response dari server
   */
  logout: () => {
    return api.post('/auth/logout');
  },

  /**
   * Get current user data
   * @returns {Promise} Response dengan data user
   */
  me: () => {
    return api.get('/auth/me');
  },

  /**
   * Register user baru
   * @param {string} name - Nama user
   * @param {string} email - Email user
   * @param {string} password - Password user
   * @returns {Promise} Response dari server
   */
  register: (name, email, password) => {
    return api.post('/auth/register', { name, email, password });
  },
};

// ==============================================
// PRODUCTS API - Fungsi untuk produk
// ==============================================

export const productsApi = {
  /**
   * Get semua produk with optional filters
   * Semua user yang sudah login bisa akses
   * @param {Object} params - { search, sort }
   * @returns {Promise} Response dengan array produk
   */
  getAll: (params = {}) => {
    return api.get('/products', { params });
  },

  /**
   * Get produk by ID
   * Semua user yang sudah login bisa akses
   * @param {number} id - ID produk
   * @returns {Promise} Response dengan data produk
   */
  getById: (id) => {
    return api.get(`/products/${id}`);
  },

  /**
   * Buat produk baru (Admin only)
   * @param {Object} data - { name, description, imageUrl, price, stock }
   * @returns {Promise} Response dengan produk baru
   */
  create: (data) => {
    return api.post('/products', data);
  },

  /**
   * Update produk (Admin only)
   * @param {number} id - ID produk
   * @param {Object} data - { name?, description?, imageUrl?, price?, stock? }
   * @returns {Promise} Response dengan produk updated
   */
  update: (id, data) => {
    return api.put(`/products/${id}`, data);
  },

  /**
   * Hapus produk (Admin only)
   * @param {number} id - ID produk
   * @returns {Promise} Response sukses/gagal
   */
  delete: (id) => {
    return api.delete(`/products/${id}`);
  },

  /**
   * Jual produk / kurangi stok (Admin & Seller only)
   * @param {number} id - ID produk
   * @param {number} quantity - Jumlah yang dijual
   * @returns {Promise} Response dengan data transaksi
   */
  sell: (id, quantity) => {
    return api.post(`/products/${id}/sell`, { quantity });
  },
};

// ==============================================
// USERS API - Fungsi untuk user management
// ==============================================

export const usersApi = {
  /**
   * Get semua user (Admin only)
   * @returns {Promise} Response dengan array user
   */
  getAll: () => {
    return api.get('/users');
  },

  /**
   * Get user by ID (Admin only)
   * @param {number} id - ID user
   * @returns {Promise} Response dengan data user
   */
  getById: (id) => {
    return api.get(`/users/${id}`);
  },

  /**
   * Buat user baru (Admin only)
   * @param {Object} data - { name, email, password, roleId }
   * @returns {Promise} Response dengan user baru
   */
  create: (data) => {
    return api.post('/users', data);
  },

  /**
   * Ubah role user (Admin only)
   * @param {number} id - ID user
   * @param {number} roleId - ID role baru
   * @returns {Promise} Response dengan user updated
   */
  changeRole: (id, roleId) => {
    return api.put(`/users/${id}/change-role`, { roleId });
  },

  /**
   * Hapus user (Admin only)
   * @param {number} id - ID user
   * @returns {Promise} Response sukses/gagal
   */
  delete: (id) => {
    return api.delete(`/users/${id}`);
  },

  /**
   * Get semua role (Admin only)
   * @returns {Promise} Response dengan array role
   */
  getRoles: () => {
    return api.get('/users/roles');
  },
};
