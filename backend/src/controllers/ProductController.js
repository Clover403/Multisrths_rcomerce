/**
 * ==============================================
 * PRODUCT CONTROLLER
 * ==============================================
 * 
 * PERMISSIONS:
 * - Admin: Full access (create, read, update, delete, sell)
 * - Seller: Read all products + Sell only
 * - User/Pelanggan: Read all products only
 * 
 * SELL LOGIC:
 * - Must validate stock before selling
 * - Stock cannot go negative
 * - Returns error if quantity > available stock
 */

const prisma = require('../config/database');

class ProductController {

  /**
   * GET ALL PRODUCTS
   * ------------------------------------------
   * Endpoint: GET /api/products
   * Query: ?search=&sort=name_asc|name_desc|date_asc|date_desc|price_asc|price_desc
   * Access: All authenticated users (Admin, Seller, User)
   */
  getAll = async (req, res) => {
    try {
      const { search, sort } = req.query;

      // Build where clause
      let where = {};
      
      if (search) {
        where.name = {
          contains: search,
          mode: 'insensitive'
        };
      }

      // Build orderBy
      let orderBy = { createdAt: 'desc' };
      
      if (sort) {
        switch (sort) {
          case 'name_asc':
            orderBy = { name: 'asc' };
            break;
          case 'name_desc':
            orderBy = { name: 'desc' };
            break;
          case 'date_asc':
            orderBy = { createdAt: 'asc' };
            break;
          case 'date_desc':
            orderBy = { createdAt: 'desc' };
            break;
          case 'price_asc':
            orderBy = { price: 'asc' };
            break;
          case 'price_desc':
            orderBy = { price: 'desc' };
            break;
        }
      }

      const products = await prisma.product.findMany({
        where,
        orderBy
      });

      res.json({
        success: true,
        data: products
      });

    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * GET PRODUCT BY ID
   * ------------------------------------------
   * Endpoint: GET /api/products/:id
   * Access: All authenticated users
   */
  getById = async (req, res) => {
    try {
      const { id } = req.params;

      const product = await prisma.product.findUnique({
        where: { id: parseInt(id) }
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      res.json({
        success: true,
        data: product
      });

    } catch (error) {
      console.error('Get product by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * CREATE NEW PRODUCT
   * ------------------------------------------
   * Endpoint: POST /api/products
   * Access: Admin only
   * Body: { name, description, imageUrl, price, stock }
   */
  create = async (req, res) => {
    try {
      const { name, description, imageUrl, price, stock } = req.body;

      // Validate required fields
      if (!name || price === undefined || price === null) {
        return res.status(400).json({
          success: false,
          message: 'Nama dan harga produk harus diisi.'
        });
      }

      if (price < 0) {
        return res.status(400).json({
          success: false,
          message: 'Harga tidak boleh negatif.'
        });
      }

      if (stock !== undefined && stock < 0) {
        return res.status(400).json({
          success: false,
          message: 'Stok tidak boleh negatif.'
        });
      }

      const product = await prisma.product.create({
        data: {
          name,
          description: description || null,
          imageUrl: imageUrl || null,
          price: parseFloat(price),
          stock: stock ? parseInt(stock) : 0
        }
      });

      res.status(201).json({
        success: true,
        message: 'Produk berhasil ditambahkan.',
        data: product
      });

    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * UPDATE PRODUCT
   * ------------------------------------------
   * Endpoint: PUT /api/products/:id
   * Access: Admin only
   * Body: { name?, description?, imageUrl?, price?, stock? }
   */
  update = async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, imageUrl, price, stock } = req.body;

      // Check if product exists
      const existingProduct = await prisma.product.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      // Validate values
      if (price !== undefined && price < 0) {
        return res.status(400).json({
          success: false,
          message: 'Harga tidak boleh negatif.'
        });
      }

      if (stock !== undefined && stock < 0) {
        return res.status(400).json({
          success: false,
          message: 'Stok tidak boleh negatif.'
        });
      }

      // Build update object
      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
      if (price !== undefined) updateData.price = parseFloat(price);
      if (stock !== undefined) updateData.stock = parseInt(stock);

      const product = await prisma.product.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      res.json({
        success: true,
        message: 'Produk berhasil diperbarui.',
        data: product
      });

    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * DELETE PRODUCT
   * ------------------------------------------
   * Endpoint: DELETE /api/products/:id
   * Access: Admin only
   */
  delete = async (req, res) => {
    try {
      const { id } = req.params;

      const existingProduct = await prisma.product.findUnique({
        where: { id: parseInt(id) }
      });

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      await prisma.product.delete({
        where: { id: parseInt(id) }
      });

      res.json({
        success: true,
        message: 'Produk berhasil dihapus.'
      });

    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }

  /**
   * SELL PRODUCT (Reduce Stock)
   * ------------------------------------------
   * Endpoint: POST /api/products/:id/sell
   * Access: Admin & Seller only
   * Body: { quantity }
   * 
   * IMPORTANT:
   * - Must get FRESH stock from database
   * - Validate quantity <= available stock
   * - NEVER allow negative stock
   */
  sell = async (req, res) => {
    try {
      const { id } = req.params;
      const { quantity } = req.body;
      const userId = req.user.id;

      // Validate quantity
      if (!quantity || quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Jumlah penjualan harus lebih dari 0.'
        });
      }

      // Get FRESH product data from database
      const product = await prisma.product.findUnique({
        where: { id: parseInt(id) }
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Produk tidak ditemukan.'
        });
      }

      // CRITICAL: Validate stock BEFORE selling
      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Stok tidak mencukupi! Stok tersedia: ${product.stock}, Jumlah diminta: ${quantity}`
        });
      }

      // Calculate total
      const total = parseFloat(product.price) * parseInt(quantity);
      const newStock = product.stock - parseInt(quantity);

      // Use database transaction to ensure data consistency
      const result = await prisma.$transaction(async (tx) => {
        // Update product stock
        const updatedProduct = await tx.product.update({
          where: { id: parseInt(id) },
          data: { stock: newStock }
        });

        // Create transaction record
        const transaction = await tx.transaction.create({
          data: {
            productId: parseInt(id),
            userId: userId,
            quantity: parseInt(quantity),
            total: total
          },
          include: {
            product: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        });

        return { updatedProduct, transaction };
      });

      res.json({
        success: true,
        message: `Penjualan berhasil! ${quantity} unit ${product.name} terjual. Sisa stok: ${newStock}`,
        data: {
          product: result.updatedProduct,
          transaction: result.transaction
        }
      });

    } catch (error) {
      console.error('Sell product error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server.'
      });
    }
  }
}

module.exports = new ProductController();
