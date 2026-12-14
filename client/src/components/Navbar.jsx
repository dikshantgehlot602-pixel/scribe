
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Scribe<span>.</span>
        </Link>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/notes/new" className="btn">
                New Note
              </Link>

              <span>{user.email}</span>

              <Link to="/profile" className="btn">
                Profile
              </Link>

              <button onClick={handleLogout} className="btn">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn">
                Sign In
              </Link>

              <Link to="/signup" className="btn">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
