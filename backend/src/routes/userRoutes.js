const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');
const { authenticate, authorize } = require('../middleware/auth');

/**
 * User Routes
 * Base path: /api/users
 * All routes require Admin authentication
 */

// Apply authentication middleware to all routes
router.use(authenticate);
router.use(authorize('Admin'));

// GET /api/users/roles - Get all roles (Admin only)
router.get('/roles', userController.getRoles);

// GET /api/users - Get all users (Admin only)
router.get('/', userController.getAll);

// GET /api/users/:id - Get user by ID (Admin only)
router.get('/:id', userController.getById);

// POST /api/users - Create new user (Admin only)
router.post('/', userController.create);

// PUT /api/users/:id/change-role - Change user role (Admin only)
router.put('/:id/change-role', userController.changeRole);

// DELETE /api/users/:id - Delete user (Admin only)
router.delete('/:id', userController.delete);

module.exports = router;
