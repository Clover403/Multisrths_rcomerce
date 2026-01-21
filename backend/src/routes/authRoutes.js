const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const { authenticate } = require('../middleware/auth');

/**
 * Auth Routes
 * Base path: /api/auth
 */

// POST /api/auth/login - Login user
router.post('/login', authController.login);

// POST /api/auth/register - Register new user
router.post('/register', authController.register);

// POST /api/auth/logout - Logout user (requires authentication)
router.post('/logout', authenticate, authController.logout);

// GET /api/auth/me - Get current user (requires authentication)
router.get('/me', authenticate, authController.me);

module.exports = router;
