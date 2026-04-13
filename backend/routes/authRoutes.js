const express = require("express");
const router = express.Router();
const {
  login,
  forgotPassword,
  resetPassword,
  getMe,
} = require("../controllers/authController");
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware')

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post("/login", login);

// @desc    Forgot password - send reset email
// @route   POST /api/auth/forgot-password
// @access  Public
router.post("/forgot-password", forgotPassword);

// @desc    Reset password using token
// @route   POST /api/auth/reset-password/:token
// @access  Public
router.post("/reset-password/:token", resetPassword);

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
router.get("/me", protect, getMe);

module.exports = router;