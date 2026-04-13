import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';

export default function DeveloperProfile() {
  const { user } = useAuth();

  const [name, setName]           = useState(user?.name || '');
  const [password, setPassword]   = useState('');
  const [confirm, setConfirm]     = useState('');
  const [msg, setMsg]             = useState('');
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setError('');

    if (password && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const payload = { name };
    if (password) payload.password = password;

    try {
      await API.patch('/users/profile', payload);
      setMsg('Profile updated successfully!');
      setPassword(''); setConfirm('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally { setLoading(false); }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <Link to="/developer">
          <button className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }}>← Back to Board</button>
        </Link>

        <h1 className="page-title">My Profile</h1>

        <div className="card" style={{ maxWidth: 480 }}>
          {msg   && <div className="alert alert-success">{msg}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="Your name" required />
            </div>

            <div className="form-group">
              <label>Email (cannot change)</label>
              <input value={user?.email || ''} disabled
                style={{ background: '#f8f8f8', cursor: 'not-allowed' }} />
            </div>

            <hr className="divider" />
            <p style={{ fontSize: '0.85rem', color: '#888', marginBottom: 12 }}>
              Leave password fields empty to keep current password.
            </p>

            <div className="form-group">
              <label>New Password</label>
              <input type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="New password (min 6 chars)" minLength={6} />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Repeat new password" />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
