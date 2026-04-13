const express = require("express");
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.get("/",    protect, authorizeRoles("admin", "manager"), getProjects);
router.get("/:id", protect, authorizeRoles("admin", "manager"), getProjectById);
router.post("/",   protect, authorizeRoles("manager"), createProject);
router.put("/:id", protect, authorizeRoles("manager"), updateProject);
router.delete("/:id", protect, authorizeRoles("manager"), deleteProject);

module.exports = router;
