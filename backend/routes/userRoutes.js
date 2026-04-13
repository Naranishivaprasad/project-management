const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getDevelopers,
  getStats,
  createUser,
  toggleUserStatus,
  updateUserRole,
  updateProfile,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// IMPORTANT: specific routes must come before /:id routes
router.get("/stats",      protect, authorizeRoles("admin"), getStats);
router.get("/developers", protect, authorizeRoles("admin", "manager"), getDevelopers);

router.get("/",           protect, authorizeRoles("admin"), getAllUsers);
router.post("/",          protect, authorizeRoles("admin"), createUser);
router.patch("/:id/status", protect, authorizeRoles("admin"), toggleUserStatus);
router.patch("/:id/role",   protect, authorizeRoles("admin"), updateUserRole);
router.patch("/profile",    protect, authorizeRoles("developer"), updateProfile);

module.exports = router;
