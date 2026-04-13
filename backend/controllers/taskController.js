const Task = require("../models/Task");
const logActivity = require("../utils/logActivity");

// @desc    Get tasks based on role
// @route   GET /api/tasks
// @access  Private/Admin/Manager/Developer
const getTasks = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === "admin") {
      tasks = await Task.find()
        .populate("assignedTo", "name email")
        .populate("createdBy", "name")
        .populate("project", "name");
    } else if (req.user.role === "manager") {
      tasks = await Task.find({ createdBy: req.user._id })
        .populate("assignedTo", "name email")
        .populate("createdBy", "name")
        .populate("project", "name");
    } else {
      tasks = await Task.find({ assignedTo: req.user._id })
        .populate("project", "name")
        .populate("createdBy", "name");
    }
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name")
      .populate("project", "name");

    if (!task) return res.status(404).json({ message: "Task not found" });

    // Developers can only view their own tasks
    if (
      req.user.role === "developer" &&
      task.assignedTo._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new task and assign to developer
// @route   POST /api/tasks
// @access  Private/Manager
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate, projectId } = req.body;

    const task = await Task.create({
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      project: projectId,
      createdBy: req.user._id,
      status: "todo",
    });

    await logActivity({
      userId: req.user._id,
      action: "TASK_CREATED",
      description: `Manager ${req.user.name} created task "${title}"`,
      projectId,
      taskId: task._id,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task details (title, description, priority, dueDate, assignedTo)
// @route   PUT /api/tasks/:id
// @access  Private/Manager
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    Object.assign(task, req.body);
    await task.save();

    await logActivity({
      userId: req.user._id,
      action: "TASK_UPDATED",
      description: `Manager ${req.user.name} updated task "${task.title}"`,
      projectId: task.project,
      taskId: task._id,
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task status — move across Kanban columns
// @route   PATCH /api/tasks/:id/status
// @access  Private/Developer
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const oldStatus = task.status;
    task.status = status;
    await task.save();

    await logActivity({
      userId: req.user._id,
      action: "TASK_STATUS_CHANGED",
      description: `${req.user.name} moved task "${task.title}" from ${oldStatus} to ${status}`,
      taskId: task._id,
      projectId: task.project,
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private/Manager
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const taskTitle = task.title;
    await task.deleteOne();

    await logActivity({
      userId: req.user._id,
      action: "TASK_DELETED",
      description: `Manager ${req.user.name} deleted task "${taskTitle}"`,
      projectId: task.project,
    });

    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, updateTaskStatus, deleteTask };
