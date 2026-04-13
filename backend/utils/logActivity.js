const ActivityLog = require("../models/ActivityLog");

// @desc    Helper function to log key events in the system
const logActivity = async ({
  userId,
  action,
  description,
  projectId = null,
  taskId = null,
}) => {
  try {
    await ActivityLog.create({
      userId,
      action,
      description,
      projectId,
      taskId,
    });
  } catch (error) {
    // Log error but don't crash the main request
    console.error(`Activity log error: ${error.message}`);
  }
};

module.exports = logActivity;