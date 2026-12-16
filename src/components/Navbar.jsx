import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar({ theme, toggleTheme }) {
  const { user, loading, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error.message || 'Could not sign out. Please try again.'
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="site-header">
      <div className="navbar container">
        <Link to="/" className="brand">
          <img
            src="/lisha-logo.png"
            alt="Lisha Agrovet"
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

          {!loading && (
            isAuthenticated ? (
              <>
                <span className="nav-user">
                  {user.full_name}
                </span>

                <button
                  type="button"
                  className="nav-button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? 'Signing out...' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-button">
                  Login
                </Link>

                <Link to="/signup" className="nav-button">
                  Sign Up
                </Link>
              </>
            )
          )}

          <Link to="/shop" className="nav-button">
            Explore Shop
          </Link>
        </div>
      </div>

      {logoutError && (
        <p className="auth-message" role="alert">
          {logoutError}
        </p>
      )}
    </header>
  )
}
