const express = require("express");
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.get("/",           protect, authorizeRoles("admin", "manager", "developer"), getTasks);
router.get("/:id",        protect, authorizeRoles("admin", "manager", "developer"), getTaskById);
router.post("/",          protect, authorizeRoles("manager"), createTask);
router.put("/:id",        protect, authorizeRoles("manager"), updateTask);
router.patch("/:id/status", protect, authorizeRoles("developer"), updateTaskStatus);
router.delete("/:id",     protect, authorizeRoles("manager"), deleteTask);

module.exports = router;
