import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

export default function ManagerDashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks]       = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([API.get('/projects'), API.get('/tasks')])
      .then(([pRes, tRes]) => {
        setProjects(pRes.data.projects || pRes.data);
        setTasks(tRes.data.tasks || tRes.data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Count tasks by status
  const taskCounts = {
    todo:       tasks.filter(t => t.status === 'todo').length,
    inprogress: tasks.filter(t => t.status === 'inprogress').length,
    done:       tasks.filter(t => t.status === 'done').length,
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <h1 className="page-title">Manager Dashboard</h1>

        {loading ? <p>Loading...</p> : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{projects.length}</div>
                <div className="stat-label">My Projects</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{tasks.length}</div>
                <div className="stat-label">Total Tasks</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{taskCounts.todo}</div>
                <div className="stat-label">To Do</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{taskCounts.inprogress}</div>
                <div className="stat-label">In Progress</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{taskCounts.done}</div>
                <div className="stat-label">Done</div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="card">
              <p className="section-title">Quick Navigation</p>
              <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                <Link to="/manager/projects"><button className="btn btn-primary">📁 My Projects</button></Link>
                <Link to="/manager/tasks"><button className="btn btn-primary">✅ Manage Tasks</button></Link>
                <Link to="/manager/activity"><button className="btn btn-warning">📜 Activity Log</button></Link>
              </div>
            </div>

            {/* Recent projects */}
            <div className="card">
              <p className="section-title">Recent Projects</p>
              {projects.length === 0 ? (
                <p className="text-muted">No projects yet. <Link to="/manager/projects">Create one!</Link></p>
              ) : (
                <table>
                  <thead>
                    <tr><th>Name</th><th>Description</th><th>Status</th><th>Created</th></tr>
                  </thead>
                  <tbody>
                    {projects.slice(0, 5).map(p => (
                      <tr key={p._id}>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.description || '—'}</td>
                        <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                        <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
