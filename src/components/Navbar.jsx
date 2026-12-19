import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const {
    user,
    loading,
    sessionError,
    retrySession,
    isAuthenticated,
    logout,
  } = useAuth()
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
          {isAuthenticated && user?.role === 'customer' && (
            <NavLink
              to="/my-bookings"
              className={({ isActive }) =>
                isActive ? 'settings-link active' : 'settings-link'
              }
            >
              My Bookings
            </NavLink>
          )}

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              isActive ? 'settings-link active' : 'settings-link'
            }
          >
            Settings
          </NavLink>

          {loading ? (
            <span className="nav-session-status" role="status">
              Checking session...
            </span>
          ) : sessionError ? (
            <>
              <span className="nav-session-status" role="status">
                Account status unavailable
              </span>

              <button
                type="button"
                className="nav-button"
                onClick={retrySession}
              >
                Retry
              </button>
            </>
          ) : isAuthenticated && user ? (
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
