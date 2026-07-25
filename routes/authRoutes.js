const express = require('express');
const { check } = require('express-validator');
const { signup, login } = require('../controllers/authController');

const router = express.Router();

// @route   POST /api/auth/signup
// @desc    Register user or admin
router.post(
  '/signup',
  [
    check('name', 'Name is required').notEmpty().trim(),
    check('email', 'Please include a valid email').isEmail().normalizeEmail(),
    check('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
    check('role', 'Role must be either user or admin').optional().isIn(['user', 'admin']),
  ],
  signup
);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail().normalizeEmail(),
    check('password', 'Password is required').exists(),
  ],
  login
);

module.exports = router;
