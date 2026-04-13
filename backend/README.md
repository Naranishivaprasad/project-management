# Project Management System — Backend

Node.js + Express + MongoDB REST API for the role-based Project Management System.

---

## Folder Structure

```
backend/
├── config/
│   ├── db.js                 # MongoDB connection
│   └── mail.js               # Nodemailer / Mailtrap config
├── controllers/
│   ├── authController.js     # Login, forgot/reset password
│   ├── userController.js     # User CRUD (Admin), stats, developer list, profile
│   ├── projectController.js  # Project CRUD (Manager)
│   ├── taskController.js     # Task CRUD, status update (Kanban)
│   ├── commentController.js  # Comments on tasks
│   └── activityController.js # Activity log with filters
├── middleware/
│   ├── authMiddleware.js     # JWT protect
│   └── roleMiddleware.js     # Role-based access control
├── models/
│   ├── User.js
│   ├── Project.js
│   ├── Task.js
│   ├── Comment.js
│   └── ActivityLog.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── projectRoutes.js
│   ├── taskRoutes.js
│   ├── commentRoutes.js
│   └── activityRoutes.js
├── seed/
│   └── seed.js               # Populates DB with sample data
├── utils/
│   ├── logActivity.js        # Helper to write activity log entries
│   └── sendEmail.js          # Nodemailer email helper
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

---

## Setup Instructions

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your `.env`:

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Any strong random string |
| `JWT_EXPIRES_IN` | Token expiry e.g. `7d` |
| `MAILTRAP_HOST` | Mailtrap SMTP host |
| `MAILTRAP_PORT` | Mailtrap SMTP port |
| `MAILTRAP_USER` | Mailtrap username |
| `MAILTRAP_PASS` | Mailtrap password |
| `MAIL_FROM` | Sender email address |
| `FRONTEND_URL` | Frontend URL e.g. `http://localhost:5173` |

### 3. Run the seed script

```bash
npm run seed
```

Creates **5 users**, **2 projects**, **5 tasks**, and sample activity logs.

| Name | Email | Role | Password | Status |
|---|---|---|---|---|
| Rahul Sharma | rahul.sharma@taskapp.dev | Admin | Test@123 | Active |
| Sneha Rao | sneha.rao@pm.dev | Manager | Test@123 | Active |
| Priya Mehta | priya.mehta@taskapp.dev | Developer | Test@123 | Active |
| Arjun Nair | arjun.nair@taskapp.dev | Developer | Test@123 | Active |
| Rohan Das | rohan.das@taskapp.dev | Developer | Test@123 | Disabled |

### 4. Start the server

```bash
npm run dev    # Development (nodemon)
npm start      # Production
```

Server runs on `http://localhost:5000`.

---

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Login with email + password |
| GET | `/api/auth/me` | Private | Get current user info |
| POST | `/api/auth/forgot-password` | Public | Send password reset email |
| POST | `/api/auth/reset-password/:token` | Public | Reset password with token |

### Users
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/users` | Admin | Get all users |
| GET | `/api/users/stats` | Admin | Dashboard stats (users by role, projects, tasks) |
| GET | `/api/users/developers` | Admin, Manager | List active developers (for task assignment) |
| POST | `/api/users` | Admin | Create user |
| PATCH | `/api/users/:id/status` | Admin | Enable/disable user |
| PATCH | `/api/users/:id/role` | Admin | Change user role |
| PATCH | `/api/users/profile` | Developer | Update own name/password |

### Projects
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/projects` | Admin, Manager | Get projects (Admin: all, Manager: own) |
| GET | `/api/projects/:id` | Admin, Manager | Get single project |
| POST | `/api/projects` | Manager | Create project |
| PUT | `/api/projects/:id` | Manager | Update project |
| DELETE | `/api/projects/:id` | Manager | Delete project |

### Tasks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/tasks` | All | Get tasks (role-filtered) |
| GET | `/api/tasks/:id` | All | Get single task |
| POST | `/api/tasks` | Manager | Create task |
| PUT | `/api/tasks/:id` | Manager | Update task details |
| PATCH | `/api/tasks/:id/status` | Developer | Move task across Kanban columns |
| DELETE | `/api/tasks/:id` | Manager | Delete task |

### Comments
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/tasks/:taskId/comments` | All | Get comments for a task |
| POST | `/api/tasks/:taskId/comments` | Developer | Add a comment |

### Activity Log
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/activity` | Admin, Manager | Get logs with filters |

**Activity log query params:** `startDate`, `endDate`, `userId` (Admin only), `action`

**Task status values:** `todo` | `inprogress` | `done`

---

## Deployment (Render)

1. Push backend to a public GitHub repo (make sure `.env` is in `.gitignore`).
2. Create a new **Web Service** on [Render](https://render.com).
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `npm start`
5. Add all env variables in the Render dashboard.
6. Run seed via Render shell: `npm run seed`
