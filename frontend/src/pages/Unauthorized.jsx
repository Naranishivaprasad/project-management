import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Unauthorized() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const goHome = () => {
    if (user?.role === 'admin')      navigate('/admin');
    else if (user?.role === 'manager') navigate('/manager');
    else                               navigate('/developer');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card text-center" style={{ maxWidth: 400 }}>
        <div style={{ fontSize: '4rem', marginBottom: 12 }}>🚫</div>
        <h2 style={{ marginBottom: 8 }}>Access Denied</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          You don't have permission to view this page.
        </p>
        <button className="btn btn-primary" onClick={goHome}>Go to My Dashboard</button>
      </div>
    </div>
  );
}
