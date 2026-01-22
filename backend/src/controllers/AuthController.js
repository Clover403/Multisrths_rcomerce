/**
 * ==============================================
 * AUTH CONTROLLER
 * ==============================================
 * 
 * Controller ini menangani semua operasi autentikasi:
 * - Login user
 * - Logout user  
 * - Get current user (me)
 * - Register user baru
 * 
 * Menggunakan:
 * - bcryptjs: untuk hash dan verifikasi password
 * - jsonwebtoken: untuk membuat dan verifikasi JWT token
 * - prisma: untuk operasi database
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const config = require('../config');

class AuthController {
  
  /**
   * LOGIN USER
   * ------------------------------------------
   * Endpoint: POST /api/auth/login
   * Body: { email, password }
   * 
   * Proses:
   * 1. Validasi input (email & password wajib diisi)
   * 2. Cari user berdasarkan email di database
   * 3. Verifikasi password dengan bcrypt
   * 4. Buat JWT token jika berhasil
   * 5. Return data user + token
   */
  login = async (req, res) => {
    try {
      // STEP 1: Ambil email dan password dari request body
      const { email, password } = req.body;

      // STEP 2: Validasi - pastikan email dan password tidak kosong
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email dan password harus diisi.'
        });
      }

      // STEP 3: Cari user di database berdasarkan email
      // include: { role: true } = ikut ambil data role-nya
      const user = await prisma.user.findUnique({
        where: { email },
        include: { role: true }
      });

      // STEP 4: Jika user tidak ditemukan, return error
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Email atau password salah.'
        });
      }

      // STEP 5: Verifikasi password
      // bcrypt.compare() membandingkan password plain dengan hash
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Email atau password salah.'
        });
      }

      // STEP 6: Buat JWT token
      // Payload berisi userId dan role untuk keperluan authorization
      const token = jwt.sign(
        { userId: user.id, role: user.role.name },
        config.jwt.secret,          // Secret key dari config
        { expiresIn: config.jwt.expiresIn }  // Masa berlaku token (7d)
      );

      // STEP 7: Hapus password dari response (keamanan)
      const { password: _, ...userWithoutPassword } = user;

      // STEP 8: Kirim response sukses
      res.json({
        success: true,
        message: 'Login berhasil.',
        data: {
          user: userWithoutPassword,
          token
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * LOGOUT USER
   * ------------------------------------------
   * Endpoint: POST /api/auth/logout
   * 
   * Catatan: Untuk JWT, logout ditangani di client side
   * dengan menghapus token dari localStorage.
   * Server hanya mengembalikan response sukses.
   */
  logout = async (req, res) => {
    try {
      res.json({
        success: true,
        message: 'Logout berhasil.'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * GET CURRENT USER (ME)
   * ------------------------------------------
   * Endpoint: GET /api/auth/me
   * Header: Authorization: Bearer <token>
   * 
   * Proses:
   * 1. Middleware auth sudah memverifikasi token
   * 2. req.user berisi data user dari middleware
   * 3. Return data user tanpa password
   */
  me = async (req, res) => {
    try {
      // req.user sudah di-set oleh middleware authenticate
      const { password: _, ...userWithoutPassword } = req.user;
      
      res.json({
        success: true,
        data: userWithoutPassword
      });
    } catch (error) {
      console.error('Get me error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * REGISTER USER BARU
   * ------------------------------------------
   * Endpoint: POST /api/auth/register
   * Body: { name, email, password, role (optional) }
   * 
   * Proses:
   * 1. Validasi input (termasuk password strength)
   * 2. Cek apakah email sudah terdaftar
   * 3. Validasi role (default: Pelanggan)
   * 4. Hash password dengan bcrypt
   * 5. Simpan user ke database
   * 6. Buat JWT token
   * 7. Return data user + token
   */
  register = async (req, res) => {
    try {
      // STEP 1: Ambil data dari request body
      const { name, email, password, role } = req.body;

      // STEP 2: Validasi input wajib
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Nama, email, dan password harus diisi.'
        });
      }

      // STEP 3: Validasi password strength
      // Minimal 8 karakter, harus ada huruf besar, kecil, angka, dan karakter khusus
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!passwordRegex.test(password)) {
        return res.status(400).json({
          success: false,
          message: 'Password harus minimal 8 karakter dan mengandung huruf besar, huruf kecil, angka, dan karakter khusus (@$!%*?&).'
        });
      }

      // STEP 4: Cek apakah email sudah terdaftar
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email sudah terdaftar.'
        });
      }

      // STEP 5: Validasi dan ambil role (default: Pelanggan)
      // User yang register sendiri otomatis jadi Pelanggan
      const allowedRoles = ['Pelanggan', 'Seller'];
      const selectedRole = role || 'Pelanggan'; // Default ke Pelanggan
      
      if (!allowedRoles.includes(selectedRole)) {
        return res.status(400).json({
          success: false,
          message: 'Role harus Pelanggan atau Seller.'
        });
      }

      const roleData = await prisma.role.findUnique({
        where: { name: selectedRole }
      });

      if (!roleData) {
        return res.status(500).json({
          success: false,
          message: 'Role tidak ditemukan di database. Pastikan seeding sudah dijalankan.'
        });
      }

      // STEP 6: Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // STEP 7: Simpan user ke database
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          roleId: roleData.id
        },
        include: { role: true }
      });

      // STEP 8: Buat JWT token
      const token = jwt.sign(
        { userId: user.id, role: user.role.name },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      // STEP 9: Hapus password dari response
      const { password: _, ...userWithoutPassword } = user;

      // STEP 10: Kirim response sukses dengan status 201 (Created)
      res.status(201).json({
        success: true,
        message: 'Registrasi berhasil.',
        data: {
          user: userWithoutPassword,
          token
        }
      });

    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

// Export instance dari class
module.exports = new AuthController();
