
import { Link, NavLink } from 'react-router-dom'
import './Navbar.css'

export default function Navbar({ theme, toggleTheme }) {
  return (
    <header className="site-header">
      <div className="navbar container">
        <Link to="/" className="brand">
          <img
            src="/lisha-logo.png"
            alt="Lisha Agrivita"
            className="brand-logo"
          />
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/services">Services</NavLink>
          <NavLink to="/training">Training</NavLink>
          <NavLink to="/faq">FAQ</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <NavLink to="/admin">Admin (Demo)</NavLink>
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>

          <Link to="/login" className="nav-button">
            Login
          </Link>

          <Link to="/shop" className="nav-button">
            Explore Shop
          </Link>
        </div>
      </div>
    </header>
  )
}
