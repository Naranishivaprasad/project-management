import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

// ── Modal for Create / Edit Project ──
function ProjectModal({ project, onClose, onSaved }) {
  const isEdit = !!project;
  const [form, setForm] = useState({
    name:        project?.name        || '',
    description: project?.description || '',
    status:      project?.status      || 'active',
  });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (isEdit) {
        await API.put(`/projects/${project._id}`, form);
      } else {
        await API.post('/projects', form);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save project.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>{isEdit ? 'Edit Project' : 'Create New Project'}</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project Name</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Website Redesign" required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Optional description..." />
          </div>
          {isEdit && (
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          )}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ManagerProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null); // null | 'create' | project object

  const fetchProjects = () => {
    setLoading(true);
    API.get('/projects')
      .then(res => setProjects(res.data.projects || res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    try {
      await API.delete(`/projects/${id}`);
      fetchProjects();
    } catch (err) { alert(err.response?.data?.message || 'Error deleting project.'); }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="flex-between" style={{ marginBottom: 20 }}>
          <h1 className="page-title" style={{ margin: 0 }}>My Projects</h1>
          <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Project</button>
        </div>

        <div className="card">
          {loading ? <p>Loading projects...</p> : projects.length === 0 ? (
            <p className="text-muted text-center">No projects yet. Create your first one!</p>
          ) : (
            <table>
              <thead>
                <tr><th>Name</th><th>Description</th><th>Status</th><th>Created</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {projects.map(p => (
                  <tr key={p._id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.description || '—'}</td>
                    <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-sm btn-warning" onClick={() => setModal(p)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteProject(p._id)}>Delete</button>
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
        <ProjectModal
          project={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={fetchProjects}
        />
      )}
    </>
  );
}
