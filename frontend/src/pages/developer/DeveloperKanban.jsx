import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

const COLUMNS = [
  { key: 'todo',       label: '📋 To Do',      next: 'inprogress', nextLabel: '→ Start'  },
  { key: 'inprogress', label: '⚙️ In Progress', next: 'done',       nextLabel: '→ Done'   },
  { key: 'done',       label: '✅ Done',        next: null,         nextLabel: null       },
];

export default function DeveloperKanban() {
  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [movingId, setMovingId] = useState(null);

  const fetchTasks = () => {
    setLoading(true);
    API.get('/tasks')
      .then(res => setTasks(res.data.tasks || res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); }, []);

  const moveTask = async (taskId, newStatus) => {
    setMovingId(taskId);
    try {
      await API.patch(`/tasks/${taskId}/status`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update task status.');
    } finally { setMovingId(null); }
  };

  const getTasksByStatus = (status) => tasks.filter(t => t.status === status);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="flex-between" style={{ marginBottom: 20 }}>
          <h1 className="page-title" style={{ margin: 0 }}>My Tasks (Kanban Board)</h1>
          <Link to="/developer/profile">
            <button className="btn btn-secondary">👤 My Profile</button>
          </Link>
        </div>

        {loading ? <p>Loading tasks...</p> : (
          <div className="kanban">
            {COLUMNS.map(col => (
              <div className="kanban-col" key={col.key}>
                <div className="kanban-col-title">
                  {col.label}
                  <span style={{ background: '#ddd', borderRadius: '50%', padding: '2px 8px', fontSize: '0.8rem', fontWeight: 700 }}>
                    {getTasksByStatus(col.key).length}
                  </span>
                </div>

                {getTasksByStatus(col.key).length === 0 ? (
                  <p className="text-muted" style={{ fontSize: '0.85rem', textAlign: 'center', marginTop: 20 }}>
                    No tasks here
                  </p>
                ) : (
                  getTasksByStatus(col.key).map(task => (
                    <div className="kanban-card" key={task._id}>
                      <h4>{task.title}</h4>
                      {task.description && <p>{task.description}</p>}

                      <div className="flex gap-2" style={{ flexWrap: 'wrap', marginBottom: 6 }}>
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                        {task.dueDate && (
                          <span className="badge" style={{ background: '#f0f0f0', color: '#555' }}>
                            📅 {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: 8 }}>
                        Project: {task.project?.name || '—'}
                      </div>

                      <div className="card-actions">
                        {/* Move to next status */}
                        {col.next && (
                          <button
                            className="btn btn-sm btn-primary"
                            disabled={movingId === task._id}
                            onClick={() => moveTask(task._id, col.next)}
                          >
                            {movingId === task._id ? '...' : col.nextLabel}
                          </button>
                        )}
                        {/* View Comments */}
                        <Link to={`/developer/tasks/${task._id}/comments`}>
                          <button className="btn btn-sm btn-secondary">💬 Comments</button>
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
