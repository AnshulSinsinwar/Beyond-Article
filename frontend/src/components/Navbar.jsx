import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div className="logo-icon">BC</div>
          <span className="logo-text">BeyondChats</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Articles</Link>
          <a href="https://beyondchats.com" target="_blank" rel="noopener noreferrer" className="nav-link">
            Visit BeyondChats
          </a>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
