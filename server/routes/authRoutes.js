
const express = require('express');
const router = express.Router();

const controller = require('../controllers/authController');
const { wrap } = require('../services/errors');
const { protect } = require('../middleware/auth');

const { rateLimit } = require('express-rate-limit');

// Rate limiter configuration
const limit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 60,                // Maximum 60 requests
  standardHeaders: true,
  legacyHeaders: false
});

// LOGIN ROUTE
router.post(
  '/login',
  limit,
  wrap(controller.login)
);

// REGISTER ROUTE
router.post(
  '/register',
  limit,
  wrap(controller.register)
);

// GET LOGGED-IN USER DETAILS
router.get(
  '/me',
  protect,
  wrap(controller.me)
);

// Export router
module.exports = router;
