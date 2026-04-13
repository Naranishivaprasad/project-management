require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");
const ActivityLog = require("../models/ActivityLog");

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected for seeding...");
};

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany();
  await Project.deleteMany();
  await Task.deleteMany();
  await ActivityLog.deleteMany();
  console.log("Cleared existing data.");

  // Create users — plain passwords, pre-save hook handles hashing
  const users = await User.create([
    {
      name: "Rahul Sharma",
      email: "rahul.sharma@taskapp.dev",
      password: "Test@123",
      role: "admin",
      status: "active",
    },
    {
      name: "Sneha Rao",
      email: "sneha.rao@pm.dev",
      password: "Test@123",
      role: "manager",
      status: "active",
    },
    {
      name: "Priya Mehta",
      email: "priya.mehta@taskapp.dev",
      password: "Test@123",
      role: "developer",
      status: "active",
    },
    {
      name: "Arjun Nair",
      email: "arjun.nair@taskapp.dev",
      password: "Test@123",
      role: "developer",
      status: "active",
    },
    {
      name: "Rohan Das",
      email: "rohan.das@taskapp.dev",
      password: "Test@123",
      role: "developer",
      status: "disabled",
    },
  ]);

  const [admin, manager, priya, arjun] = users;
  console.log(`Created ${users.length} users.`);

  // Create 2 projects — use "createdBy" (matches Project schema)
  const projects = await Project.create([
    {
      name: "E-Commerce Platform",
      description: "Build a scalable e-commerce platform with payment integration.",
      createdBy: manager._id,
      status: "active",
    },
    {
      name: "Internal HR Portal",
      description: "Automate HR processes including leave, payroll, and onboarding.",
      createdBy: manager._id,
      status: "active",
    },
  ]);

  const [project1, project2] = projects;
  console.log(`Created ${projects.length} projects.`);

  // Create 5 tasks — status values match Task schema enum: "todo" | "inprogress" | "done"
  const tasks = await Task.create([
    {
      title: "Design product listing page",
      description: "Create a responsive product listing page with filters and sorting.",
      project: project1._id,
      assignedTo: priya._id,
      createdBy: manager._id,
      status: "todo",
      priority: "high",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Integrate Razorpay payment gateway",
      description: "Add Razorpay SDK, handle success/failure webhooks.",
      project: project1._id,
      assignedTo: arjun._id,
      createdBy: manager._id,
      status: "inprogress",   // Fixed: was "in-progress" — not in schema enum
      priority: "high",
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Set up CI/CD pipeline",
      description: "Configure GitHub Actions for automated testing and deployment.",
      project: project1._id,
      assignedTo: priya._id,
      createdBy: manager._id,
      status: "done",
      priority: "medium",
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Build leave management module",
      description: "Allow employees to apply for leave and managers to approve/reject.",
      project: project2._id,
      assignedTo: arjun._id,
      createdBy: manager._id,
      status: "todo",
      priority: "medium",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: "Design onboarding checklist UI",
      description: "Create step-by-step onboarding flow for new employees.",
      project: project2._id,
      assignedTo: priya._id,
      createdBy: manager._id,
      status: "inprogress",   // Fixed: was "in-progress" — not in schema enum
      priority: "low",
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log(`Created ${tasks.length} tasks.`);

  // Seed activity logs — use correct field names (userId, projectId) and uppercase enum values
  await ActivityLog.create([
    {
      userId: admin._id,
      action: "USER_CREATED",
      description: "Admin created user Sneha Rao with role manager",
    },
    {
      userId: manager._id,
      action: "PROJECT_CREATED",
      description: `Manager created project: ${project1.name}`,
      projectId: project1._id,
    },
    {
      userId: manager._id,
      action: "PROJECT_CREATED",
      description: `Manager created project: ${project2.name}`,
      projectId: project2._id,
    },
    {
      userId: manager._id,
      action: "TASK_CREATED",
      description: `Task created: "Design product listing page"`,
      projectId: project1._id,
      taskId: tasks[0]._id,
    },
    {
      userId: manager._id,
      action: "TASK_CREATED",
      description: `Task created: "Integrate Razorpay payment gateway"`,
      projectId: project1._id,
      taskId: tasks[1]._id,
    },
    {
      userId: arjun._id,
      action: "TASK_STATUS_CHANGED",
      description: `Task "Integrate Razorpay payment gateway" moved from todo to inprogress`,
      projectId: project1._id,
      taskId: tasks[1]._id,
    },
    {
      userId: priya._id,
      action: "TASK_STATUS_CHANGED",
      description: `Task "Set up CI/CD pipeline" moved from inprogress to done`,
      projectId: project1._id,
      taskId: tasks[2]._id,
    },
  ]);

  console.log("Seeded activity logs.");
  console.log("\n✅ Seed complete!");
  console.log("────────────────────────────────");
  console.log("Login credentials (all passwords: Test@123)");
  console.log("  Admin:     rahul.sharma@taskapp.dev");
  console.log("  Manager:   sneha.rao@pm.dev");
  console.log("  Developer: priya.mehta@taskapp.dev");
  console.log("  Developer: arjun.nair@taskapp.dev");
  console.log("  Disabled:  rohan.das@taskapp.dev");
  console.log("────────────────────────────────");

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
