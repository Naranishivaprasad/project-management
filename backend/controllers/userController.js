const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");
const logActivity = require("../utils/logActivity");

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -resetPasswordToken -resetPasswordExpire");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active developers (for Manager task assignment dropdown)
// @route   GET /api/users/developers
// @access  Private/Manager/Admin
const getDevelopers = async (req, res) => {
  try {
    const developers = await User.find({ role: "developer", status: "active" }).select(
      "name email status"
    );
    res.json(developers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get system stats for Admin dashboard
// @route   GET /api/users/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const [usersByRole, totalProjects, tasksByStatus] = await Promise.all([
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      Project.countDocuments(),
      Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    res.json({
      usersByRole: usersByRole.reduce((acc, cur) => {
        acc[cur._id] = cur.count;
        return acc;
      }, {}),
      totalProjects,
      tasksByStatus: tasksByStatus.reduce((acc, cur) => {
        acc[cur._id] = cur.count;
        return acc;
      }, {}),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new user
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    // Assign plain password — pre-save hook in User model handles hashing
    const user = await User.create({ name, email, password, role, status: "active" });

    await logActivity({
      userId: req.user._id,
      action: "USER_CREATED",
      description: `Admin ${req.user.name} created user ${name} with role ${role}`,
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Enable or disable a user account
// @route   PATCH /api/users/:id/status
// @access  Private/Admin
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = user.status === "active" ? "disabled" : "active";
    await user.save();

    await logActivity({
      userId: req.user._id,
      action: "USER_STATUS_CHANGED",
      description: `Admin ${req.user.name} ${user.status === "active" ? "enabled" : "disabled"} user ${user.name}`,
    });

    res.json({ message: `User ${user.status}`, status: user.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role
// @route   PATCH /api/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const oldRole = user.role;
    user.role = role;
    await user.save();

    await logActivity({
      userId: req.user._id,
      action: "USER_ROLE_CHANGED",
      description: `Admin ${req.user.name} changed ${user.name}'s role from ${oldRole} to ${role}`,
    });

    res.json({ message: "Role updated", role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update own profile (name and password) — Developer only
// @route   PATCH /api/users/profile
// @access  Private/Developer
const updateProfile = async (req, res) => {
  try {
    const { name, password } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    // Assign plain password — pre-save hook handles hashing
    if (password) user.password = password;

    await user.save();
    res.json({ message: "Profile updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getDevelopers,
  getStats,
  createUser,
  toggleUserStatus,
  updateUserRole,
  updateProfile,
};
