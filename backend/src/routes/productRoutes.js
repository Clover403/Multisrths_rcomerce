const express = require('express');
const router = express.Router();
const productController = require('../controllers/ProductController');
const { authenticate, authorize } = require('../middleware/auth');

/**
 * Product Routes
 * Base path: /api/products
 * 
 * PERMISSIONS:
 * - GET /products: All authenticated users (Admin, Seller, User)
 * - POST /products: Admin only
 * - PUT /products/:id: Admin only
 * - DELETE /products/:id: Admin only
 * - POST /products/:id/sell: Admin & Seller only
 */

// Apply authentication middleware to all routes
router.use(authenticate);

// GET /api/products - Get all products (All authenticated users)
router.get('/', productController.getAll);

// GET /api/products/:id - Get product by ID (All authenticated users)
router.get('/:id', productController.getById);

// POST /api/products - Create new product (Admin only)
router.post('/', authorize('Admin'), productController.create);

// PUT /api/products/:id - Update product (Admin only)
router.put('/:id', authorize('Admin'), productController.update);

// DELETE /api/products/:id - Delete product (Admin only)
router.delete('/:id', authorize('Admin'), productController.delete);

// POST /api/products/:id/sell - Sell product / reduce stock (Admin & Seller only)
router.post('/:id/sell', authorize('Admin', 'Seller'), productController.sell);

module.exports = router;
