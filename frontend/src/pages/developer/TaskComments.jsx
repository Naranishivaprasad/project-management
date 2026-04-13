import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

export default function TaskComments() {
  const { taskId }            = useParams();
  const [task, setTask]       = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText]       = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError]     = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      API.get(`/tasks/${taskId}`),
      API.get(`/tasks/${taskId}/comments`),
    ])
      .then(([tRes, cRes]) => {
        setTask(tRes.data.task || tRes.data);
        setComments(cRes.data.comments || cRes.data);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [taskId]);

  const postComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true); setError('');
    try {
      await API.post(`/tasks/${taskId}/comments`, { text });
      setText('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment.');
    } finally { setPosting(false); }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <Link to="/developer">
          <button className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }}>← Back to Board</button>
        </Link>

        {loading ? <p>Loading...</p> : (
          <>
            {/* Task Info */}
            <div className="card">
              <h2 style={{ marginBottom: 8 }}>{task?.title}</h2>
              {task?.description && <p style={{ color: '#666', marginBottom: 10 }}>{task.description}</p>}
              <div className="flex gap-2">
                <span className={`badge badge-${task?.status}`}>{task?.status}</span>
                <span className={`badge badge-${task?.priority}`}>{task?.priority}</span>
                {task?.dueDate && (
                  <span className="badge" style={{ background: '#f0f0f0', color: '#555' }}>
                    📅 {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>

            {/* Add Comment */}
            <div className="card">
              <p className="section-title">Add a Comment</p>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={postComment}>
                <div className="form-group">
                  <textarea
                    rows={3}
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Write your comment here..."
                    required
                  />
                </div>
                <button className="btn btn-primary" type="submit" disabled={posting}>
                  {posting ? 'Posting...' : 'Post Comment'}
                </button>
              </form>
            </div>

            {/* Comments List */}
            <div className="card">
              <p className="section-title">Comments ({comments.length})</p>
              {comments.length === 0 ? (
                <p className="text-muted text-center">No comments yet. Be the first!</p>
              ) : (
                comments.map(c => (
                  <div key={c._id} style={{
                    padding: '12px 0',
                    borderBottom: '1px solid #f0f0f0',
                  }}>
                    <div className="flex-between" style={{ marginBottom: 4 }}>
                      <strong style={{ fontSize: '0.9rem' }}>{c.author?.name || 'Unknown'}</strong>
                      <span className="text-muted">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#444' }}>{c.text}</p>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
