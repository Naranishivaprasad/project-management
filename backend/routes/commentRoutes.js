const express = require("express");
const router = express.Router({ mergeParams: true }); // mergeParams to access taskId
const {
  getComments,
  addComment,
} = require("../controllers/commentController");
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware')

// @desc    Get all comments for a task
// @route   GET /api/tasks/:taskId/comments
// @access  Private
router.get("/", protect, authorizeRoles("admin", "manager", "developer"), getComments);

// @desc    Add a comment to a task
// @route   POST /api/tasks/:taskId/comments
// @access  Private/Developer
router.post("/", protect, authorizeRoles("developer"), addComment);

module.exports = router;