import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Login          from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';
import Unauthorized   from './pages/Unauthorized';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminProjects  from './pages/admin/AdminProjects';
import AdminTasks     from './pages/admin/AdminTasks';
import AdminActivity  from './pages/admin/AdminActivity';

// Manager pages
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ManagerProjects  from './pages/manager/ManagerProjects';
import ManagerTasks     from './pages/manager/ManagerTasks';
import ManagerActivity  from './pages/manager/ManagerActivity';

// Developer pages
import DeveloperKanban  from './pages/developer/DeveloperKanban';
import TaskComments     from './pages/developer/TaskComments';
import DeveloperProfile from './pages/developer/DeveloperProfile';

// Root redirect — send user to their dashboard if already logged in
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  if (!user)   return <Navigate to="/login" replace />;
  if (user.role === 'admin')   return <Navigate to="/admin" replace />;
  if (user.role === 'manager') return <Navigate to="/manager" replace />;
  return <Navigate to="/developer" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Root */}
          <Route path="/"  element={<RootRedirect />} />

          {/* Public */}
          <Route path="/login"                    element={<Login />} />
          <Route path="/forgot-password"          element={<ForgotPassword />} />
          <Route path="/reset-password/:token"    element={<ResetPassword />} />
          <Route path="/unauthorized"             element={<Unauthorized />} />

          {/* ── Admin Routes ── */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          } />
          <Route path="/admin/projects" element={
            <ProtectedRoute roles={['admin']}>
              <AdminProjects />
            </ProtectedRoute>
          } />
          <Route path="/admin/tasks" element={
            <ProtectedRoute roles={['admin']}>
              <AdminTasks />
            </ProtectedRoute>
          } />
          <Route path="/admin/activity" element={
            <ProtectedRoute roles={['admin']}>
              <AdminActivity />
            </ProtectedRoute>
          } />

          {/* ── Manager Routes ── */}
          <Route path="/manager" element={
            <ProtectedRoute roles={['manager']}>
              <ManagerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/manager/projects" element={
            <ProtectedRoute roles={['manager']}>
              <ManagerProjects />
            </ProtectedRoute>
          } />
          <Route path="/manager/tasks" element={
            <ProtectedRoute roles={['manager']}>
              <ManagerTasks />
            </ProtectedRoute>
          } />
          <Route path="/manager/activity" element={
            <ProtectedRoute roles={['manager']}>
              <ManagerActivity />
            </ProtectedRoute>
          } />

          {/* ── Developer Routes ── */}
          <Route path="/developer" element={
            <ProtectedRoute roles={['developer']}>
              <DeveloperKanban />
            </ProtectedRoute>
          } />
          <Route path="/developer/tasks/:taskId/comments" element={
            <ProtectedRoute roles={['developer']}>
              <TaskComments />
            </ProtectedRoute>
          } />
          <Route path="/developer/profile" element={
            <ProtectedRoute roles={['developer']}>
              <DeveloperProfile />
            </ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
