import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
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
  const location = useLocation()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // The menu is tied to the current page, so navigating closes it.
  const locationKey = `${location.pathname}${location.search}${location.hash}`
  const [menuLocationKey, setMenuLocationKey] = useState(null)
  const isMenuOpen = menuLocationKey === locationKey

  useEffect(() => {
    if (!isMenuOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuLocationKey(null)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  function closeMenu() {
    setMenuLocationKey(null)
  }

  function toggleMenu() {
    setMenuLocationKey((current) =>
      current === locationKey ? null : locationKey
    )
  }

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      closeMenu()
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
        <Link to="/" className="brand" onClick={closeMenu}>
          <img
            src="/lisha-logo.png"
            alt="Lisha Agrovita Agrovet"
            className="brand-logo"
            width="440"
            height="181"
          />
        </Link>

        <button
          type="button"
          className={`nav-toggle${isMenuOpen ? ' is-open' : ''}`}
          aria-label={
            isMenuOpen
              ? 'Close navigation menu'
              : 'Open navigation menu'
          }
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={toggleMenu}
        >
          <span className="nav-toggle-bar" aria-hidden="true" />
          <span className="nav-toggle-bar" aria-hidden="true" />
          <span className="nav-toggle-bar" aria-hidden="true" />
        </button>

        <div
          id="primary-navigation"
          className={`navbar-menu${isMenuOpen ? ' is-open' : ''}`}
        >
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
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
                <span className="nav-user">{user.full_name}</span>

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
                <Link
                  to="/login"
                  className="nav-button nav-button-outline"
                >
                  Login
                </Link>

                <Link to="/signup" className="nav-button">
                  Sign Up
                </Link>
              </>
            )}

            <Link to="/shop" className="nav-button nav-button-cta">
              Explore Shop
            </Link>
          </div>
        </div>
      </div>

      {logoutError && (
        <p className="auth-message nav-error" role="alert">
          {logoutError}
        </p>
      )}
    </header>
  )
}
