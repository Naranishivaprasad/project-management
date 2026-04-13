import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/users/stats')
      .then((res) => setStats(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const totalUsers      = stats ? Object.values(stats.usersByRole || {}).reduce((a, b) => a + b, 0) : 0;
  const totalAdmins     = stats?.usersByRole?.admin       || 0;
  const totalManagers   = stats?.usersByRole?.manager     || 0;
  const totalDevs       = stats?.usersByRole?.developer   || 0;
  const totalProjects   = stats?.totalProjects            || 0;
  const totalTasks      = stats ? Object.values(stats.tasksByStatus || {}).reduce((a, b) => a + b, 0) : 0;
  const todoTasks       = stats?.tasksByStatus?.todo      || 0;
  const inprogressTasks = stats?.tasksByStatus?.inprogress || 0;
  const doneTasks       = stats?.tasksByStatus?.done      || 0;

  return (
    <>
      <Navbar />
      <div className="page">
        <h1 className="page-title">Admin Dashboard</h1>

        {loading ? <p>Loading stats...</p> : (
          <>
            <p className="section-title">User Stats</p>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-number">{totalUsers}</div><div className="stat-label">Total Users</div></div>
              <div className="stat-card"><div className="stat-number">{totalAdmins}</div><div className="stat-label">Admins</div></div>
              <div className="stat-card"><div className="stat-number">{totalManagers}</div><div className="stat-label">Managers</div></div>
              <div className="stat-card"><div className="stat-number">{totalDevs}</div><div className="stat-label">Developers</div></div>
            </div>

            <p className="section-title" style={{ marginTop: 8 }}>Project & Task Stats</p>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-number">{totalProjects}</div><div className="stat-label">Total Projects</div></div>
              <div className="stat-card"><div className="stat-number">{totalTasks}</div><div className="stat-label">Total Tasks</div></div>
              <div className="stat-card"><div className="stat-number">{todoTasks}</div><div className="stat-label">To Do</div></div>
              <div className="stat-card"><div className="stat-number">{inprogressTasks}</div><div className="stat-label">In Progress</div></div>
              <div className="stat-card"><div className="stat-number">{doneTasks}</div><div className="stat-label">Done</div></div>
            </div>
          </>
        )}

        <div className="card">
          <p className="section-title">Quick Navigation</p>
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            <Link to="/admin/users"><button className="btn btn-primary">👥 Manage Users</button></Link>
            <Link to="/admin/projects"><button className="btn btn-secondary">📁 View Projects</button></Link>
            <Link to="/admin/tasks"><button className="btn btn-secondary">✅ View Tasks</button></Link>
            <Link to="/admin/activity"><button className="btn btn-warning">📜 Activity Log</button></Link>
          </div>
        </div>
      </div>
    </>
  );
}