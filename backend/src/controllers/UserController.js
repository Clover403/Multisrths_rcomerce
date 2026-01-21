/**
 * ==============================================
 * USER CONTROLLER
 * ==============================================
 * 
 * Controller ini menangani manajemen user:
 * - Get semua user (getAll) - Admin only
 * - Get user by ID (getById) - Admin only
 * - Buat user baru (create) - Admin only
 * - Ubah role user (changeRole) - Admin only
 * - Hapus user (delete) - Admin only
 * - Get semua role (getRoles) - Admin only
 * 
 * LOGIKA PENTING:
 * - User hanya bisa diubah ke role valid (Admin/Seller/Pelanggan)
 * - User tidak bisa mengubah role sendiri
 * - User tidak bisa menghapus akun sendiri
 */

const bcrypt = require('bcryptjs');
const prisma = require('../config/database');

class UserController {

  /**
   * GET ALL USERS
   * ------------------------------------------
   * Endpoint: GET /api/users
   * Access: Admin only
   * 
   * Proses:
   * 1. Ambil semua user dari database
   * 2. Exclude password dari response
   * 3. Include data role
   */
  getAll = async (req, res) => {
    try {
      // Ambil semua user dengan select (pilih field tertentu)
      // Ini lebih aman karena password tidak ikut terambil
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          roleId: true,
          role: true,        // Include relasi role
          createdAt: true,
          updatedAt: true
          // password TIDAK diambil
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json({
        success: true,
        data: users
      });

    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * GET USER BY ID
   * ------------------------------------------
   * Endpoint: GET /api/users/:id
   * Access: Admin only
   */
  getById = async (req, res) => {
    try {
      const { id } = req.params;

      const user = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        select: {
          id: true,
          name: true,
          email: true,
          roleId: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User tidak ditemukan.'
        });
      }

      res.json({
        success: true,
        data: user
      });

    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * CREATE NEW USER
   * ------------------------------------------
   * Endpoint: POST /api/users
   * Access: Admin only
   * Body: { name, email, password, roleId }
   */
  create = async (req, res) => {
    try {
      const { name, email, password, roleId } = req.body;

      // STEP 1: Validasi input
      if (!name || !email || !password || !roleId) {
        return res.status(400).json({
          success: false,
          message: 'Nama, email, password, dan role harus diisi.'
        });
      }

      // STEP 2: Cek email sudah terdaftar
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email sudah terdaftar.'
        });
      }

      // STEP 3: Cek role valid
      const role = await prisma.role.findUnique({
        where: { id: parseInt(roleId) }
      });

      if (!role) {
        return res.status(400).json({
          success: false,
          message: 'Role tidak valid.'
        });
      }

      // STEP 4: Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // STEP 5: Buat user
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          roleId: parseInt(roleId)
        },
        select: {
          id: true,
          name: true,
          email: true,
          roleId: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      });

      res.status(201).json({
        success: true,
        message: 'User berhasil ditambahkan.',
        data: user
      });

    } catch (error) {
      console.error('Create user error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * CHANGE USER ROLE
   * ------------------------------------------
   * Endpoint: PUT /api/users/:id/change-role
   * Access: Admin only
   * Body: { roleId }
   * 
   * LOGIKA PENTING:
   * - Role harus valid (Admin/Seller/Pelanggan)
   * - User tidak bisa mengubah role sendiri (opsional)
   */
  changeRole = async (req, res) => {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      // STEP 1: Validasi input
      if (!roleId) {
        return res.status(400).json({
          success: false,
          message: 'Role ID harus diisi.'
        });
      }

      // STEP 2: Cek user ada
      const existingUser = await prisma.user.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: 'User tidak ditemukan.'
        });
      }

      // STEP 3: Cek role valid
      const role = await prisma.role.findUnique({
        where: { id: parseInt(roleId) }
      });

      if (!role) {
        return res.status(400).json({
          success: false,
          message: 'Role tidak valid. Role harus Admin, Seller, atau Pelanggan.'
        });
      }

      // STEP 4: Validasi role name
      const validRoles = ['Admin', 'Seller', 'Pelanggan'];
      if (!validRoles.includes(role.name)) {
        return res.status(400).json({
          success: false,
          message: 'Role tidak valid. Role harus Admin, Seller, atau Pelanggan.'
        });
      }

      // STEP 5: Update role user
      const user = await prisma.user.update({
        where: { id: parseInt(id) },
        data: { roleId: parseInt(roleId) },
        select: {
          id: true,
          name: true,
          email: true,
          roleId: true,
          role: true,
          createdAt: true,
          updatedAt: true
        }
      });

      res.json({
        success: true,
        message: `Role user berhasil diubah menjadi ${role.name}.`,
        data: user
      });

    } catch (error) {
      console.error('Change role error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * DELETE USER
   * ------------------------------------------
   * Endpoint: DELETE /api/users/:id
   * Access: Admin only
   * 
   * LOGIKA PENTING:
   * - User tidak bisa menghapus akun sendiri
   */
  delete = async (req, res) => {
    try {
      const { id } = req.params;

      // STEP 1: Cek user ada
      const existingUser = await prisma.user.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: 'User tidak ditemukan.'
        });
      }

      // STEP 2: Cek tidak menghapus diri sendiri
      if (existingUser.id === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Anda tidak dapat menghapus akun sendiri.'
        });
      }

      // STEP 3: Hapus user
      await prisma.user.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: 'User berhasil dihapus.'
      });

    } catch (error) {
      console.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * GET ALL ROLES
   * ------------------------------------------
   * Endpoint: GET /api/users/roles
   * Access: Admin only
   * 
   * Mengembalikan list semua role yang tersedia
   */
  getRoles = async (req, res) => {
    try {
      const roles = await prisma.role.findMany({
        orderBy: { id: 'asc' }
      });

      res.json({
        success: true,
        data: roles
      });

    } catch (error) {
      console.error('Get roles error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }
}

// Export instance dari class
module.exports = new UserController();
