import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="navbar">
      
      {/* LEFT SIDE (LOGO + TITLE) */}
      <div className="nav-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        
        <img 
          src="/favicon.png" 
          alt="logo" 
          style={{ width: '35px', height: '35px', objectFit: 'contain' }}
        />

        <h2 style={{ margin: 0 }}>Project Management System</h2>
      </div>

      {/* RIGHT SIDE */}
      <div className="nav-right">
        <span>
          👤 {user?.name} &nbsp;|&nbsp; 
          <strong style={{ textTransform: 'capitalize' }}>
            {user?.role}
          </strong>
        </span>
        <button onClick={handleLogout}>Logout</button>
      </div>

    </div>
  );
}