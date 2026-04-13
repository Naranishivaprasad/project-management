import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

// ── Task Modal ──
function TaskModal({ task, projects, developers, onClose, onSaved }) {
  const isEdit = !!task;

  // IMPORTANT: backend createTask expects "projectId", not "project"
  // backend updateTask uses Object.assign(task, req.body) so we send "project" for edit
  const [form, setForm] = useState({
    title:       task?.title           || '',
    description: task?.description     || '',
    projectId:   task?.project?._id    || task?.project || (projects[0]?._id || ''),
    assignedTo:  task?.assignedTo?._id || task?.assignedTo || (developers[0]?._id || ''),
    priority:    task?.priority        || 'medium',
    dueDate:     task?.dueDate ? task.dueDate.substring(0, 10) : '',
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (isEdit) {
        // For update, backend does Object.assign so send "project" field
        const editPayload = {
          title:       form.title,
          description: form.description,
          project:     form.projectId,
          assignedTo:  form.assignedTo,
          priority:    form.priority,
          dueDate:     form.dueDate,
        };
        await API.put(`/tasks/${task._id}`, editPayload);
      } else {
        // For create, backend destructures "projectId" specifically
        await API.post('/tasks', form);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>{isEdit ? 'Edit Task' : 'Create New Task'}</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Title</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Design homepage" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={2} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Optional details..." />
          </div>
          <div className="form-group">
            <label>Project</label>
            <select value={form.projectId} onChange={e => setForm({ ...form, projectId: e.target.value })} required>
              <option value="">Select Project</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Assign To (Developer)</label>
            <select value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })} required>
              <option value="">Select Developer</option>
              {developers.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input type="date" value={form.dueDate}
              onChange={e => setForm({ ...form, dueDate: e.target.value })} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ManagerTasks() {
  const [tasks, setTasks]           = useState([]);
  const [projects, setProjects]     = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(null);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      API.get('/tasks'),
      API.get('/projects'),
      API.get('/users/developers'),
    ])
      .then(([tRes, pRes, dRes]) => {
        setTasks(tRes.data.tasks || tRes.data);
        setProjects(pRes.data.projects || pRes.data);
        setDevelopers(dRes.data.developers || dRes.data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await API.delete(`/tasks/${id}`);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="flex-between" style={{ marginBottom: 20 }}>
          <h1 className="page-title" style={{ margin: 0 }}>Task Management</h1>
          <button className="btn btn-primary" onClick={() => setModal('create')} disabled={projects.length === 0}>
            + New Task
          </button>
        </div>

        {projects.length === 0 && !loading && (
          <div className="alert alert-error">You need to create a project first before adding tasks.</div>
        )}

        <div className="card">
          {loading ? <p>Loading tasks...</p> : tasks.length === 0 ? (
            <p className="text-muted text-center">No tasks yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Project</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(t => (
                  <tr key={t._id}>
                    <td><strong>{t.title}</strong></td>
                    <td>{t.project?.name || '—'}</td>
                    <td>{t.assignedTo?.name || '—'}</td>
                    <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                    <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                    <td>{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-sm btn-warning" onClick={() => setModal(t)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteTask(t._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          projects={projects}
          developers={developers}
          onClose={() => setModal(null)}
          onSaved={fetchAll}
        />
      )}
    </>
  );
}
