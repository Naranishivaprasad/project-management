import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

export default function ManagerActivity() {
  const [allLogs, setAllLogs] = useState([]);
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', action: '', user: '' });

  const fetchLogs = (f) => {
    setLoading(true);
    const params = {};

    // Fix timezone: startDate = start of that day in local time (00:00:00)
    // endDate = end of that day in local time (23:59:59)
    if (f.startDate) {
      params.startDate = new Date(f.startDate + 'T00:00:00').toISOString();
    }
    if (f.endDate) {
      params.endDate = new Date(f.endDate + 'T23:59:59').toISOString();
    }
    if (f.action) params.action = f.action;

    API.get('/activity', { params })
      .then(res => {
        const data = res.data.logs || res.data;
        setAllLogs(data);
        filterByUser(data, f.user);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const filterByUser = (data, userName) => {
    if (!userName.trim()) { setLogs(data); return; }
    const s = userName.toLowerCase();
    setLogs(data.filter(log =>
      log.userId?.name?.toLowerCase().includes(s) ||
      log.userId?.email?.toLowerCase().includes(s)
    ));
  };

  useEffect(() => {
    fetchLogs({ startDate: '', endDate: '', action: '', user: '' });
  }, []);

  const handleApply = (e) => {
    e.preventDefault();
    fetchLogs(filters);
  };

  const handleClear = () => {
    const empty = { startDate: '', endDate: '', action: '', user: '' };
    setFilters(empty);
    fetchLogs(empty);
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <h1 className="page-title">Activity Log (My Projects)</h1>

        <div className="card">
          <p className="section-title">Filter</p>
          <form onSubmit={handleApply}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12 }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Start Date</label>
                <input type="date" value={filters.startDate}
                  onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>End Date</label>
                <input type="date" value={filters.endDate}
                  onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Action Type</label>
                <select value={filters.action}
                  onChange={e => setFilters(f => ({ ...f, action: e.target.value }))}>
                  <option value="">All Actions</option>
                  <option value="TASK_CREATED">Task Created</option>
                  <option value="TASK_UPDATED">Task Updated</option>
                  <option value="TASK_STATUS_CHANGED">Task Status Changed</option>
                  <option value="TASK_DELETED">Task Deleted</option>
                  <option value="PROJECT_CREATED">Project Created</option>
                  <option value="PROJECT_UPDATED">Project Updated</option>
                  <option value="PROJECT_DELETED">Project Deleted</option>
                  <option value="COMMENT_ADDED">Comment Added</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Search by User Name</label>
                <input value={filters.user} placeholder="e.g. Priya..."
                  onChange={e => {
                    const val = e.target.value;
                    setFilters(f => ({ ...f, user: val }));
                    filterByUser(allLogs, val);
                  }} />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button type="submit" className="btn btn-primary">Apply</button>
              <button type="button" className="btn btn-secondary" onClick={handleClear}>Clear</button>
            </div>
          </form>
        </div>

        <div className="card">
          {loading ? <p>Loading logs...</p> : logs.length === 0 ? (
            <p className="text-muted text-center">No activity logs found.</p>
          ) : (
            <>
              <p className="text-muted" style={{ marginBottom: 12 }}>
                Showing {logs.length} log{logs.length !== 1 ? 's' : ''}
              </p>
              <table>
                <thead>
                  <tr><th>Date & Time</th><th>User</th><th>Action</th><th>Details</th></tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{new Date(log.createdAt).toLocaleString()}</td>
                      <td>{log.userId?.name || '—'}</td>
                      <td>
                        <span className="badge" style={{ background: '#e8f4f8', color: '#1a5276' }}>
                          {log.action?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#555' }}>{log.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </>
  );
}