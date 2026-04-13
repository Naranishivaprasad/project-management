# Project Management System

Role-based Project Management System with Admin, Manager, and Developer roles.

## Project Structure

```
project-management/
├── backend/    ← Node.js + Express + MongoDB
└── frontend/   ← React 18 + Vite
```

---

## 1. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in:
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/projectmanagement
JWT_SECRET=anyrandomsecretkey123
JWT_EXPIRES_IN=7d
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_mailtrap_user
MAILTRAP_PASS=your_mailtrap_pass
MAIL_FROM=noreply@taskapp.dev
FRONTEND_URL=http://localhost:5173
```

Then seed the database and start:
```bash
npm run seed    # creates 5 users, 2 projects, 5 tasks
npm run dev     # starts backend on http://localhost:5000
```

---

## 2. Setup Frontend

Open a NEW terminal:
```bash
cd frontend
npm install
cp .env.example .env   # already set to http://localhost:5000/api
npm run dev            # starts frontend on http://localhost:5173
```

---

## Login Credentials (all passwords: Test@123)

| Name         | Email                        | Role      | Status   |
|--------------|------------------------------|-----------|----------|
| Rahul Sharma | rahul.sharma@taskapp.dev     | Admin     | Active   |
| Sneha Rao    | sneha.rao@pm.dev             | Manager   | Active   |
| Priya Mehta  | priya.mehta@taskapp.dev      | Developer | Active   |
| Arjun Nair   | arjun.nair@taskapp.dev       | Developer | Active   |
| Rohan Das    | rohan.das@taskapp.dev        | Developer | Disabled |

---

## Features

- JWT Authentication with role-based redirects
- Forgot / Reset password via email (Mailtrap)
- Admin: user management, read-only projects/tasks, activity log
- Manager: create/edit/delete projects & tasks, assign developers, activity log
- Developer: Kanban board, move task status, add comments, update profile
