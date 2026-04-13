const Project = require("../models/Project");
const logActivity = require("../utils/logActivity");

// @desc    Get all projects (Admin) or own projects (Manager)
// @route   GET /api/projects
// @access  Private/Admin/Manager
const getProjects = async (req, res) => {
  try {
    let projects;
    if (req.user.role === "admin") {
      projects = await Project.find().populate("createdBy", "name email");
    } else {
      projects = await Project.find({ createdBy: req.user._id }).populate("createdBy", "name email");
    }
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private/Admin/Manager
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate("createdBy", "name email");
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (req.user.role === "manager" && project.createdBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private/Manager
const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      createdBy: req.user._id,
    });

    await logActivity({
      userId: req.user._id,
      action: "PROJECT_CREATED",
      description: `Manager ${req.user.name} created project "${name}"`,
      projectId: project._id,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private/Manager
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    project.name = req.body.name || project.name;
    project.description = req.body.description ?? project.description;
    project.status = req.body.status || project.status;
    await project.save();

    await logActivity({
      userId: req.user._id,
      action: "PROJECT_UPDATED",
      description: `Manager ${req.user.name} updated project "${project.name}"`,
      projectId: project._id,
    });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private/Manager
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (project.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const projectName = project.name;
    await project.deleteOne();

    await logActivity({
      userId: req.user._id,
      action: "PROJECT_DELETED",
      description: `Manager ${req.user.name} deleted project "${projectName}"`,
    });

    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProjects, getProjectById, createProject, updateProject, deleteProject };
