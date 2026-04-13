const Comment = require("../models/Comment");
const Task = require("../models/Task");
const logActivity = require("../utils/logActivity");

// @desc    Get all comments for a task
// @route   GET /api/tasks/:taskId/comments
// @access  Private
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate("user", "name role");
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a comment to a task
// @route   POST /api/tasks/:taskId/comments
// @access  Private/Developer
const addComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const comment = await Comment.create({
      text: req.body.text,
      task: req.params.taskId,
      user: req.user._id,
    });

    await logActivity({
      userId: req.user._id,
      action: "COMMENT_ADDED",
      description: `${req.user.name} commented on task "${task.title}"`,
      taskId: task._id,
      projectId: task.project,
    });

    const populated = await comment.populate("user", "name role");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getComments, addComment };