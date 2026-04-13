const ActivityLog = require("../models/ActivityLog");
const Project = require("../models/Project");

// @desc    Get activity logs with optional filters
// @route   GET /api/activity
// @access  Private/Admin/Manager
const getActivityLogs = async (req, res) => {
  try {
    const { startDate, endDate, userId, action } = req.query;

    let filter = {};

    // Manager scope: only logs related to their own projects
    if (req.user.role === "manager") {
      const managerProjects = await Project.find({ createdBy: req.user._id }).select("_id");
      const projectIds = managerProjects.map((p) => p._id);
      filter.projectId = { $in: projectIds };
    }

    // Admin can filter by any userId; manager filter is already locked to their projects
    if (userId && req.user.role === "admin") {
      filter.userId = userId;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    if (action) {
      filter.action = action;
    }

    const logs = await ActivityLog.find(filter)
      .populate("userId", "name email role")
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getActivityLogs };
