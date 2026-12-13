import { Link } from 'react-router-dom';

// Navigation bar for the Scribe application
const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Scribe<span>.</span>
        </Link>
        <Link to="/notes/new" className="btn">
          New Note
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;