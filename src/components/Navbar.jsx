import { Link, NavLink } from 'react-router-dom'
import './Navbar.css'

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="navbar container">
        <Link to="/" className="brand">
          <span className="brand-icon">🌱</span>
          <span>
            <strong>Lisha Agrovet</strong>
            <small>Growing better farming</small>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/services">Services</NavLink>
          <NavLink to="/training">Training</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>

        <Link to="/shop" className="nav-button">
          Explore Shop
        </Link>
      </div>
    </header>
  )
}
