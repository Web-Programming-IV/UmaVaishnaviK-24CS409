import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Scissors, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">
            <Scissors size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-name">SEWORA</span>
            <span className="brand-sub">Smart Tailoring</span>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
          <ul className="nav-links">
            <li>
              <a href="#home" onClick={(e) => handleSectionClick(e, 'home')}>
                Home
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => handleSectionClick(e, 'services')}>
                Services
              </a>
            </li>
            <li>
              <a href="#how-it-works" onClick={(e) => handleSectionClick(e, 'how-it-works')}>
                How It Works
              </a>
            </li>
            <li>
              <a href="#about" onClick={(e) => handleSectionClick(e, 'about')}>
                About Us
              </a>
            </li>
          </ul>

          <div className="nav-actions">
            <Link to="/login" className="btn btn-outline" onClick={() => setMenuOpen(false)}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
              Get Started
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
