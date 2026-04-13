const express = require("express");
const router = express.Router();
const { getActivityLogs } = require("../controllers/activityController");
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware')

// @desc    Get activity logs with filters
// @route   GET /api/activity
// @access  Private/Admin/Manager
router.get("/", protect, authorizeRoles("admin", "manager"), getActivityLogs);

module.exports = router;